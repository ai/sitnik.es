import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import pico from 'picocolors'

import { DATA } from './dirs.js'
import { get } from './get.js'
import { MyError } from './my-error.js'

const DOWNLOADS = 'https://api.npmjs.org/downloads/point/last-month'
const SEARCH = 'https://registry.npmjs.org/-/v1/search'
const PAGE = 250

let requests = {}

function once(key, fn) {
  if (!requests[key]) requests[key] = fn()
  return requests[key]
}

function npmDownloads(name = '') {
  return once(name, async () => {
    let data = await get(name ? `${DOWNLOADS}/${name}` : DOWNLOADS, 3)
    if (typeof data.downloads !== 'number') {
      throw new MyError(`No npm downloads for ${name || 'all packages'}`)
    }
    return data.downloads
  })
}

function npmUser(user) {
  return once('~' + user, async () => {
    let sum = 0
    let from = 0
    let total = 1
    while (from < total) {
      let page = await get(
        `${SEARCH}?text=maintainer:${user}&size=${PAGE}&from=${from}`,
        3
      )
      if (!Array.isArray(page.objects) || page.objects.length === 0) {
        throw new MyError(`No npm packages for maintainer ${user}`)
      }
      for (let i of page.objects) sum += i.downloads?.monthly ?? 0
      total = page.total
      from += page.objects.length
    }
    return sum
  })
}

function yearsSince(date) {
  let from = new Date(date)
  if (Number.isNaN(from.getTime())) {
    throw new MyError(`Wrong date ${date}`)
  }
  let now = new Date()
  let years = now.getUTCFullYear() - from.getUTCFullYear()
  let months = now.getUTCMonth() - from.getUTCMonth()
  if (months < 0 || (months === 0 && now.getUTCDate() < from.getUTCDate())) {
    years -= 1
  }
  return years
}

const SOURCES = {
  'npm': name => npmDownloads(name),
  'npm-share': async user => (await npmUser(user)) / (await npmDownloads()),
  'npm-user': user => npmUser(user),
  'years': date => yearsSince(date)
}

const FORMATS = {
  'npm-share': { maximumSignificantDigits: 2, style: 'percent' },
  'years': { style: 'unit', unit: 'year', unitDisplay: 'long' }
}

function parseVariable(variable) {
  let [type, ...arg] = variable.split(':')
  return [type, arg.join(':')]
}

async function loadCache() {
  if (!existsSync(DATA)) return {}
  return JSON.parse(await readFile(DATA))
}

export async function loadData(variables) {
  let cache = await loadCache()
  let data = {}
  await Promise.all(
    variables.map(async variable => {
      let [type, arg] = parseVariable(variable)
      if (!SOURCES[type]) {
        throw new MyError(`Unknown variable {${variable}}`)
      }
      try {
        data[variable] = await SOURCES[type](arg)
      } catch (e) {
        if (variable in cache && e.name !== 'MyError') {
          process.stderr.write(
            pico.yellow(`Old value was used for {${variable}}: ${e.message}\n`)
          )
          data[variable] = cache[variable]
        } else {
          throw e
        }
      }
    })
  )
  await mkdir(dirname(DATA), { recursive: true })
  await writeFile(DATA, JSON.stringify(data, null, 2) + '\n')
  return data
}

function formatShortBillions(lang, value) {
  let format = new Intl.NumberFormat(lang, { notation: 'compact' })
  if (value < 1e9 || !format.format(1e9).endsWith('M')) return undefined
  return `${format.format(value / 1e9)}\u00A0T`
}

export function formatValue(lang, variable, value, short) {
  let [type] = parseVariable(variable)
  let format = FORMATS[type] ?? {
    compactDisplay: short ? 'short' : 'long',
    notation: 'compact'
  }
  return (
    (!FORMATS[type] && short && formatShortBillions(lang, value)) ||
    new Intl.NumberFormat(lang, format).format(value)
  )
}
