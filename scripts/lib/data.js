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
const GITHUB = 'https://api.github.com'
const GITHUB_REPO = /github\.com[/:]([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/#?]|$)/
const GNOME = 'https://extensions.gnome.org'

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

function npmPackages(user) {
  return once('~' + user, async () => {
    let packages = []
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
      packages.push(...page.objects)
      total = page.total
      from += page.objects.length
    }
    return packages
  })
}

async function npmUser(user) {
  let packages = await npmPackages(user)
  return packages.reduce((sum, i) => sum + (i.downloads?.monthly ?? 0), 0)
}

function githubHeaders() {
  let headers = { 'User-Agent': 'node' }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }
  return headers
}

async function githubFollowers(user) {
  let response = await fetch(`${GITHUB}/users/${user}`, {
    headers: githubHeaders()
  })
  let data = await response.json()
  if (typeof data.followers !== 'number') {
    throw new Error(`No GitHub followers for ${user}: ${data.message}`)
  }
  return data.followers
}

async function npmStars(user) {
  if (!process.env.GITHUB_TOKEN) {
    throw new Error('Set GITHUB_TOKEN to load GitHub stars')
  }
  let repos = new Map()
  for (let i of await npmPackages(user)) {
    let match = i.package.links?.repository?.match(GITHUB_REPO)
    if (match) repos.set(`${match[1]}/${match[2]}`.toLowerCase(), match)
  }
  let query = [...repos.values()]
    .map(
      ([, owner, name], index) =>
        `r${index}: repository(owner: ${JSON.stringify(owner)}, ` +
        `name: ${JSON.stringify(name)}) { nameWithOwner stargazerCount }`
    )
    .join('\n')
  let response = await fetch(`${GITHUB}/graphql`, {
    body: JSON.stringify({ query: `{${query}}` }),
    headers: githubHeaders(),
    method: 'POST'
  })
  let result = await response.json()
  let error = result.errors?.find(i => i.type !== 'NOT_FOUND')
  if (!result.data || error) {
    throw new Error(`No GitHub stars: ${error?.message ?? result.message}`)
  }
  let stars = new Map()
  for (let repo of Object.values(result.data).filter(Boolean)) {
    stars.set(repo.nameWithOwner, repo.stargazerCount)
  }
  return [...stars.values()].reduce((sum, i) => sum + i, 0)
}

async function gnomeDownloads(user) {
  let response = await fetch(`${GNOME}/accounts/profile/${user}`)
  let html = await response.text()
  let ids = new Set(
    [...html.matchAll(/href="\/extension\/(\d+)\//g)].map(i => i[1])
  )
  if (ids.size === 0) throw new Error(`No GNOME extensions for ${user}`)
  let extensions = await Promise.all(
    [...ids].map(id => get(`${GNOME}/extension-info/?pk=${id}`, 3))
  )
  return extensions.reduce((sum, i) => sum + i.downloads, 0)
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
  'github-followers': user => githubFollowers(user),
  'gnome': user => gnomeDownloads(user),
  'npm': name => npmDownloads(name),
  'npm-share': async user => (await npmUser(user)) / (await npmDownloads()),
  'npm-stars': user => npmStars(user),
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
