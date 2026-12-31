#!/usr/bin/env node
// Checks a package as the installed app will, with the key the app carries.
// Usage: PUBKEY=<tauri.conf.json pubkey> verify-signature.mjs <file>...
import { createHash, createPublicKey, verify } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { basename } from 'node:path'

const SPKI_ED25519 = Buffer.from('302a300506032b6570032100', 'hex')
const COMMENT = 'trusted comment: '

const decode = (text) => Buffer.from(text, 'base64')
const publicLine = decode(process.env.PUBKEY).toString().split('\n')[1]
const publicKey = decode(publicLine)
const keyId = publicKey.subarray(2, 10)
const key = createPublicKey({
  key: Buffer.concat([SPKI_ED25519, publicKey.subarray(10)]),
  format: 'der',
  type: 'spki',
})

for (const file of process.argv.slice(2)) {
  const lines = decode(readFileSync(`${file}.sig`, 'utf8')).toString().split('\n')
  const signature = decode(lines[1])
  if (!signature.subarray(2, 10).equals(keyId)) throw new Error(`${basename(file)}: signed with another key`)
  const isHashed = signature.subarray(0, 2).toString() === 'ED'
  const content = readFileSync(file)
  const message = isHashed ? createHash('blake2b512').update(content).digest() : content
  const comment = Buffer.from(lines[2].slice(COMMENT.length))
  const isValid =
    verify(null, message, key, signature.subarray(10)) &&
    verify(null, Buffer.concat([signature.subarray(10), comment]), key, decode(lines[3]))
  if (!isValid) throw new Error(`${basename(file)}: invalid signature`)
  console.log(`${basename(file)}: valid signature`)
}
