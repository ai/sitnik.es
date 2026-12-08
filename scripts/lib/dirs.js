import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const SCRIPTS = join(ROOT, 'scripts')

export const SRC = join(ROOT, 'src')
export const DIST = join(ROOT, 'dist')
export const FEED = join(SRC, 'feed')
export const DATA = join(SCRIPTS, 'feed', 'data.json')
export const NGINX = join(ROOT, 'nginx.conf')
export const PACKAGE = join(ROOT, 'package.json')
export const DOTS = join(SRC, 'earth', 'dots.js')
export const ROUTE = join(SRC, 'earth', 'route.js')
export const CITIES = join(SCRIPTS, 'cities', 'cities.json')
export const PLACES = join(SCRIPTS, 'cities', 'places.json')
export const ADDRESSES = join(SCRIPTS, 'cities', 'addresses.json')
export const COUNTRIES = join(SCRIPTS, 'cities', 'countries.json')
