import { showEarth } from '../earth/earth.js'
import { query } from '../query.js'

let saveData = navigator.connection && navigator.connection.saveData

if (!saveData) showEarth()

let country = document.querySelector('[data-region]')
if (country && navigator.languages.some(i => /^ca(-|$)/i.test(i))) {
  country.textContent = country.dataset.region
}

query('.globe_visited').addEventListener('click', () => {
  showEarth()
})
