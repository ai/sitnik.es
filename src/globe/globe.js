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
visited.addEventListener('click', () => {
  showEarth()
  pinned = !pinned
  toggleRoute(pinned)
})
visited.addEventListener('mouseenter', () => {
  toggleRoute(true)
})
visited.addEventListener('mouseleave', () => {
  toggleRoute(pinned)
})
