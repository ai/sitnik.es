import { showEarth, toggleRoute } from '../earth/earth.js'
import { query } from '../query.js'

let saveData = navigator.connection && navigator.connection.saveData

if (!saveData) showEarth()

let country = document.querySelector('[data-region]')
if (country && navigator.languages.some(i => /^ca(-|$)/i.test(i))) {
  country.textContent = country.dataset.region
}

let visited = query('.globe_visited')
let pinned = false
let hovered = false

function updateRoute() {
  toggleRoute(pinned || hovered)
}

function togglePinned() {
  showEarth()
  pinned = !pinned
  visited.setAttribute('aria-pressed', pinned)
  updateRoute()
}

visited.addEventListener('click', e => {
  if (e.detail < 2 && getSelection().isCollapsed) togglePinned()
})
visited.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    if (!e.repeat) togglePinned()
  }
})
visited.addEventListener('pointerenter', e => {
  if (e.pointerType === 'mouse') {
    hovered = true
    updateRoute()
  }
})
visited.addEventListener('pointerleave', e => {
  if (e.pointerType === 'mouse') {
    hovered = false
    updateRoute()
  }
})
