// Run the engine directly from the standalone app to catch drift.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')
const start = html.indexOf('const fleet=')
const stop = html.indexOf('\nlet g;', start)
assert(start > 0 && stop > start, 'Cannot locate the simulation engine')
const { fleet, names, defaults, manifest, simulate } = Function(
  html.slice(start, stop) + '\nreturn { fleet, names, defaults, manifest, simulate }'
)()

let checked = 0
for (let i = 0; i < fleet.length; i++) {
  for (let seed = 1; seed <= 12; seed++) {
    const settings = {
      ...defaults,
      mode: seed % 2,
      pitch: [0.4, 0.8, 1.2, 1.6][seed % 4],
      carry: (seed % 3) * 50,
      variation: 40,
      disorder: (seed % 3) * 25,
      load: seed % 2 ? 60 : 100
    }
    const flight = manifest(i, settings, seed)
    const repeat = manifest(i, settings, seed)
    assert.deepEqual(flight, repeat)
    for (let id = 0; id < names.length; id++) {
      const playback = simulate(flight, id, true, true)
      const analysis = simulate(repeat, id, false)
      assert.equal(playback.end, analysis.end)
      assert.equal(playback.events.length, flight.people.length)
      assert.equal(playback.events[0].entry, 0)
      const cells = new Map()
      const seats = new Set()
      let door = 0
      for (const event of playback.events) {
        assert(!seats.has(event.id))
        seats.add(event.id)
        assert(event.entry >= door)
        door = event.route[1]
        assert(event.finish <= playback.end)
        for (let k = 0; k < event.route.length; k++) {
          const cell = event.lane * 1000 + k
          assert(event.route[k] >= (cells.get(cell) || 0))
          cells.set(cell, event.route[k + 1] || event.finish)
        }
      }
      if (!settings.disorder && [3, 4, 7].includes(id)) {
        assert.equal(playback.conflicts, 0)
      }
      checked++
    }
  }
}
console.log(checked, 'boarding simulations passed')
