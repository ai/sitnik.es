#!/usr/bin/env node

import { execFile } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { promisify } from 'node:util'
import pico from 'picocolors'

import { PACKAGE } from './lib/dirs.js'
import { MyError } from './lib/my-error.js'
import { read } from './lib/read.js'

let run = promisify(execFile)

async function versionOf(command) {
  let { stdout } = await run(command, ['--version'], {
    cwd: tmpdir(),
    env: {
      ...process.env,
      npm_config_manage_package_manager_versions: 'false'
    }
  })
  return stdout.trim().replace(/^v/, '')
}

function updateEngines(engines, versions) {
  for (let engine of [engines].flat()) {
    if (engine && versions[engine.name]) {
      engine.version = versions[engine.name]
    }
  }
}

function print(name, from, to) {
  if (from === to) {
    process.stderr.write(`${name}: ${pico.gray(to)}\n`)
  } else {
    process.stderr.write(
      `${name}: ${pico.gray(from ?? '—')} → ${pico.bold(pico.green(to))}\n`
    )
  }
}

async function updateTools() {
  let pkg = JSON.parse(await read(PACKAGE))
  let manager = pkg.packageManager?.split('@')[0] ?? 'pnpm'
  let versions = {
    node: process.versions.node,
    [manager]: await versionOf(manager)
  }

  let before = JSON.stringify(pkg)
  let oldManager = pkg.packageManager?.split('@')[1]?.split('+')[0]
  let oldNode = [pkg.devEngines?.runtime]
    .flat()
    .find(i => i?.name === 'node')?.version

  pkg.packageManager = `${manager}@${versions[manager]}`
  if (pkg.devEngines) {
    updateEngines(pkg.devEngines.runtime, versions)
    updateEngines(pkg.devEngines.packageManager, versions)
  }

  print('node', oldNode, versions.node)
  print(manager, oldManager, versions[manager])

  if (JSON.stringify(pkg) !== before) {
    await writeFile(PACKAGE, JSON.stringify(pkg, null, 2) + '\n')
  }
}

updateTools().catch(MyError.print)
