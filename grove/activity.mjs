import { execFileSync } from 'node:child_process'
import { dateOf, dayOf } from './calendar.mjs'

const query = `query($from:DateTime!,$to:DateTime!){
 user(login:"eokio"){
  createdAt
  contributionsCollection(from:$from,to:$to){
   commitContributionsByRepository(maxRepositories:100){
    repository { isPrivate nameWithOwner }
    contributions(first:100){ pageInfo{hasNextPage} nodes{occurredAt commitCount} }
   }
  }
 }
}`

function request(from, to) {
  const args = [
    'api',
    'graphql',
    '-f',
    'query=' + query,
    '-f',
    'from=' + from + 'T00:00:00Z',
    '-f',
    'to=' + to + 'T23:59:59Z',
  ]
  const res = JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }))
  if (res.errors) throw Error('Could not read contributions')
  return res.data.user
}

export function activity(from, to, read = request) {
  const counts = {}
  for (let day = from; day <= to; day += 89) {
    const start = dateOf(day),
      end = dateOf(Math.min(day + 88, to))
    const user = read(start, end)
    if (dayOf(user.createdAt.slice(0, 10)) !== 1) throw Error('Unexpected account creation date')
    const records = user.contributionsCollection.commitContributionsByRepository
    if (records.length >= 100) throw Error('Repository history may be incomplete')
    for (const { repository, contributions } of records) {
      const name = repository.nameWithOwner.toLowerCase()
      if (repository.isPrivate || !name.startsWith('eokio/') || name === 'eokio/eokio') continue
      if (contributions.pageInfo.hasNextPage) throw Error('Incomplete contribution history')
      for (const { occurredAt, commitCount } of contributions.nodes) {
        const key = occurredAt.slice(0, 10)
        if (key < start || key > end) continue
        if (!Number.isSafeInteger(commitCount) || commitCount < 0) throw Error('Invalid contribution count')
        if (commitCount) counts[key] = (counts[key] || 0) + commitCount
      }
    }
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)))
}
