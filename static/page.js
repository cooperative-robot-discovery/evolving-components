const citation = document.querySelector('#citation')
const citationToggle = document.querySelector('[aria-controls="citation"]')
const copyStatus = citation.querySelector('[role="status"]')
citationToggle.onclick = () => {
  citation.hidden = !citation.hidden
  citationToggle.setAttribute('aria-expanded', String(!citation.hidden))
  copyStatus.textContent = ''
}
citation.querySelector('button').onclick = async () => {
  try {
    await navigator.clipboard.writeText(citation.querySelector('pre').textContent)
    copyStatus.textContent = 'Copied'
  } catch {
    copyStatus.textContent = 'Select the entry above and copy it manually.'
  }
}

const sections = [...document.querySelectorAll('.section')]
const allButton = document.querySelector('#all')
const expanded = () => sections.every(section => section.open)
allButton.onclick = () => {
  const open = !expanded()
  sections.forEach(section => section.open = open)
}
let videos = []
function update() {
  allButton.textContent = expanded() ? 'Collapse all' : 'Expand all'
  for (const box of document.querySelectorAll('[data-video]')) {
    const video = videos[box.dataset.video]
    if (!video) continue
    if (box.hidden || box.closest('details:not([open])')) {
      box.replaceChildren()
      continue
    }
    if (box.querySelector('iframe')) continue
    const frame = document.createElement('iframe')
    frame.title = video.title
    frame.allowFullscreen = true
    frame.loading = 'lazy'
    frame.src = 'https://www.youtube-nocookie.com/embed/' + video.id
    const footer = document.createElement('footer')
    const link = document.createElement('a')
    link.href = video.url
    link.textContent = 'Watch on YouTube ↗'
    link.target = '_blank'
    footer.append(video.title, link)
    box.replaceChildren(frame, footer)
  }
}
document.querySelectorAll('details').forEach(section => section.addEventListener('toggle', update))
function revealSection() {
  const target = sections.find(section => section.id && '#' + section.id === location.hash)
  if (target) {
    target.open = true
    target.scrollIntoView()
  }
}
window.addEventListener('hashchange', revealSection)
revealSection()
fetch('static/videos.json').then(response => {
  if (!response.ok) throw new Error('Video list unavailable')
  return response.json()
}).then(data => {
  videos = data
  update()
}).catch(() => {
  const playlist = document.querySelector('a.playlist')
  for (const box of document.querySelectorAll('details [data-video]')) {
    const link = document.createElement('a')
    link.href = playlist.href
    link.textContent = 'Watch the video series on YouTube ↗'
    box.replaceChildren(link)
  }
})
