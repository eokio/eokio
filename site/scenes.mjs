function startWorker() {
  const source = document.getElementById('painter').textContent
  const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
  try {
    return new Worker(url)
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

const worker = startWorker()
let offline = !worker

async function draw(job) {
  if (offline) return grovePainter.render(job)
  return new Promise((resolve, reject) => {
    worker.onmessage = (e) => resolve(e.data)
    worker.onerror = reject
    worker.postMessage(job)
  }).catch(() => {
    worker.terminate()
    offline = true
    return grovePainter.render(job)
  })
}

export async function loadScene(job) {
  const { blob, night } = await draw(job)
  const url = URL.createObjectURL(blob)
  const img = new Image()
  try {
    img.src = url
    await img.decode()
    return { img, night }
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function present(art, img, duration, center) {
  const landscape = art.firstElementChild
  const previous = landscape.lastElementChild
  const offset = art.scrollLeft
  if (!previous || !duration) {
    landscape.replaceChildren(img)
  } else {
    previous.setAttribute('aria-hidden', 'true')
    previous.style.position = 'absolute'
    previous.style.inset = '0 auto auto 0'
    landscape.append(img)
  }
  if (center) art.scrollLeft = (art.scrollWidth - art.clientWidth) / 2
  if (!previous || !duration) return
  if (art.scrollLeft !== offset)
    previous.style.transform = `translateX(${art.scrollLeft - offset}px)`
  while (landscape.childElementCount > 3) landscape.firstElementChild.remove()
  const fade = img.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration,
    easing: duration < 120 ? 'linear' : 'cubic-bezier(.23,1,.32,1)',
  })
  fade.onfinish = () => {
    while (img.previousElementSibling) img.previousElementSibling.remove()
  }
}
