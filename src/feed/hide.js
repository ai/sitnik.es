const US =
  /^America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Detroit|Indiana|Kentucky|Boise)|Honolulu/

let section = document.querySelector('[data-hide-in-us]')

if (section && US.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) {
  section.remove()
}
