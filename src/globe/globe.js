import { showEarth } from '../earth/earth.js'
import { query } from '../query.js'

let saveData = navigator.connection && navigator.connection.saveData

if (window.innerWidth > 980 && !saveData) {
  showEarth()
} else {
  window.matchMedia('(min-width: 981px)').addListener(e => {
    if (e.matches) showEarth()
  })
}

let country = document.querySelector('[data-region]')
if (country && navigator.languages.some(i => /^ca(-|$)/i.test(i))) {
  country.textContent = country.dataset.region
}

query('.globe_visited').addEventListener('click', () => {
  query('.globe').classList.toggle('is-open')
  showEarth()
})
