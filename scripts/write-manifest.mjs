#!/usr/bin/env node
// Writes latest.json, what installed apps read, from the signed packages.
// Usage: VERSION=… NOTES=… REPOSITORY=owner/name write-manifest.mjs <folder>
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [folder] = process.argv.slice(2)
const { VERSION, NOTES, REPOSITORY } = process.env

const PACKAGES = {
  'darwin-aarch64': `Lyre_${VERSION}_aarch64.app.tar.gz`,
  'linux-x86_64': `Lyre_${VERSION}_amd64.AppImage`,
  'windows-x86_64': `Lyre_${VERSION}_x64-setup.exe`,
}

const platforms = {}
for (const [platform, file] of Object.entries(PACKAGES)) {
  if (!existsSync(join(folder, file))) continue
  platforms[platform] = {
    signature: readFileSync(join(folder, `${file}.sig`), 'utf8').trim(),
    url: `https://github.com/${REPOSITORY}/releases/download/v${VERSION}/${file}`,
  }
}
if (!Object.keys(platforms).length) throw new Error('no package to publish')

const manifest = { version: VERSION, notes: NOTES, pub_date: new Date().toISOString(), platforms }
writeFileSync(join(folder, 'latest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`latest.json ${VERSION}: ${Object.keys(platforms).join(', ')}`)
