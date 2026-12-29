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
fetch('videos.json').then(response => response.json()).then(data => {
  videos = data
  update()
}).catch(() => document.querySelectorAll('[data-video]').forEach(box => box.textContent = 'Video available in the local preview.'))
