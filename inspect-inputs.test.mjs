import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { loadInputs } from './inspect-inputs.mjs'

test('读取设备来件，保持收件顺序和原始载荷', async () => {
  const { site, events } = await loadInputs()
  assert.deepEqual(Object.keys(site), ["rows", "packs", "links", "jobs", "fragmentSizesMB"])
  assert.deepEqual(events.map(event => event.receivedAt), [73, 77, 87, 92, 100, 104, 107, 109, 112, 115, 118, 124, 132, 145, 158])
  assert.deepEqual(events.filter(event => event.type === "readable").map(event => event.payload), [{"job": "training", "id": "ck90", "at": 71, "step": 90, "fragments": ["weights", "optim", "cursor"]}, {"job": "training", "id": "ck90", "at": 76, "step": 90, "fragments": ["weights", "optim", "cursor"]}, {"job": "training", "id": "ck110", "step": 110, "fragments": ["weights", "cursor"], "at": 130}, {"job": "training", "id": "ck110", "step": 110, "fragments": ["weights", "optim", "cursor"], "at": 144}, {"job": "training", "id": "ck110", "step": 110, "fragments": ["weights", "optim", "cursor"], "at": 156}])
})

test('换工作目录仍可查看配套资料', async () => {
  const entry = fileURLToPath(new URL('./inspect-inputs.mjs', import.meta.url))
  const result = spawnSync(process.execPath, [entry], { cwd: tmpdir(), encoding: 'utf8' })
  assert.equal(result.status, 0, result.stderr)
  assert.equal(JSON.parse(result.stdout).frames, 15)
})

test('坏的设备来件报告具体文件和序号', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'device-input-'))
  t.after(() => rm(directory, { recursive: true, force: true }))
  await writeFile(join(directory, 'site.json'), '{}')
  await writeFile(join(directory, 'telemetry.json'), '{"events":[{"type":"no-device"}]}')
  await assert.rejects(loadInputs(directory), /telemetry\.json.*第 1 条/u)
})
