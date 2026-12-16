// Tests for the two-box regression.
//
// openEditor used to clear the hover ring, then spend sixty lines building the field,
// and only THEN claim the `editor` slot that onHover() checks. Through that window a
// mouseover (the DOM churn provokes them) re-entered showRing() and drew the ring
// straight back on top of the field. hideRing() had already cleared ringOwner, so the
// next onOut() returned early and nothing ever hid that second ring again - the user
// saw two nested pills and no way to make it stop.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const source = readFileSync(fileURLToPath(new URL('../client.js', import.meta.url)), 'utf8')

/** The body of one function, from its `function name(` to the next top-level one. */
function bodyOf(name) {
  const at = source.indexOf('function ' + name + '(')
  assert.notEqual(at, -1, name + ' must exist')
  const rest = source.slice(at)
  const end = rest.search(/\n    (?:async )?function [a-zA-Z]/)
  return end === -1 ? rest : rest.slice(0, end)
}

test('the editor slot is claimed before the ring is hidden', () => {
  // The order is the contract: onHover() bails on `editor`, so the slot has to be
  // taken before hideRing() clears ringOwner and opens the window for a re-show.
  const body = bodyOf('openEditor')
  const claimAt = body.indexOf('editor = placeholder')
  // The comment above the call mentions hideRing() as well, so match the CALL: line
  // start, whitespace, the name, and the semicolon-free statement end.
  const hideAt = body.search(/^\s+hideRing\(\)$/m)
  assert.notEqual(claimAt, -1, 'the slot must be claimed in openEditor')
  assert.notEqual(hideAt, -1, 'the ring must still be hidden')
  assert.ok(claimAt < hideAt, 'the slot must be claimed BEFORE hideRing(), not after')
})

test('the claim is a real state, so finish() and commit() can close it', () => {
  // A bare marker would leave finish() writing into an object with no fields.
  const body = bodyOf('openEditor')
  assert.match(body, /const placeholder = \{[^}]*closed: false[^}]*\}/, 'the placeholder carries closed:false')
  assert.match(body, /const state = placeholder/, 'the real state reuses the claim instead of replacing it')
  assert.match(body, /state\.previousVisibility = titleEl\.style\.visibility/, 'and takes the visibility it must restore')
})

test('onHover refuses while an editor is open', () => {
  const body = bodyOf('onHover')
  assert.match(body, /if \(editor\) return/, 'the guard that the claim exists for')
})

test('hiding the ring forgets its owner, so onOut must not be relied on afterwards', () => {
  // This is why the bug stuck: hideRing() nulls ringOwner, and onOut() bails when it is
  // null - so a ring shown after hideRing() could never be taken down by hovering away.
  const body = bodyOf('hideRing')
  assert.match(body, /ringOwner = null/)
  assert.match(bodyOf('onOut'), /if \(ringOwner === null\) return/)
})
// --- the focus ring ---------------------------------------------------------------
//
// The second pill was the INPUT's focus outline, not the platform widget. Measured on
// a live page it computes to 2px rgba(76, 141, 255, 0.45), which composites over the
// field's grey to rgb(169, 198, 251) - the pale blue edge in the reports. Setting
// outline:none on .dsr-input is not enough: the browser's own :focus-visible rule
// outranks it, so the reset has to be repeated on the focus pseudo-classes.

test('the input resets its outline on the focus pseudo-classes, not just the element', () => {
  const base = source.match(/.dsr-wrap \.dsr-input {([^}]*)}/)
  assert.ok(base, 'the base .dsr-input rule exists')
  assert.match(base[1], /outline: none/, 'the element itself drops the outline')

  // Both spellings, because engines disagree about when :focus-visible matches.
  const focus = source.match(/.dsr-wrap \.dsr-input:focus,\s*\n\s*\.dsr-wrap \.dsr-input:focus-visible \{([^}]*)\}/)
  assert.ok(focus, 'a rule covers :focus and :focus-visible')
  assert.match(focus[1], /outline: none/, 'and that rule is what outranks the browser')
})

test('appearance:none is documented as belt and braces, not as the fix', () => {
  // An earlier revision blamed appearance:none for the second pill. Measured in
  // Chromium 153 it changes no pixel of this pill on its own, and the comment saying
  // otherwise sent the next reader down the wrong path. Keep it honest.
  const comment = source.match(/\/\*\s*\n\s*\* appearance:none keeps[\s\S]*?\*\//)
  assert.ok(comment, 'the appearance:none block carries a comment')
  assert.match(comment[0], /changes no pixel|belt and braces/i, 'the comment must not call it the fix')
  assert.ok(!/That is the two-box\s*\n?\s*\*\s*report/.test(comment[0]), 'and must not claim it is the two-box cause')
})
test('the ring cannot be drawn while the editor marker is up', () => {
  // The `editor` slot was not enough on Electron: a ring showed up over an open field
  // anyway, sized to the text rather than to the field (94px against a 263px input),
  // which is the signature of showRing() rather than of a focus outline. The marker
  // is shared with the crumb-hiding rule and is raised with the claim, so this guard
  // closes the window regardless of how the hover was delivered.
  const body = bodyOf('showRing')
  assert.match(body, /hasAttribute\(EDITING_ATTR\)/, 'showRing checks the editing marker')
  assert.ok(body.indexOf('hasAttribute(EDITING_ATTR)') < body.indexOf('ringEl.style.display'),
    'the guard runs before anything is shown')
})

test('the marker is raised with the claim, not later in the function', () => {
  const body = bodyOf('openEditor')
  const claimAt = body.indexOf('editor = placeholder')
  const markAt = body.search(/setAttribute\(EDITING_ATTR/)
  const hideAt = body.search(/^\s+hideRing\(\)$/m)
  assert.notEqual(markAt, -1, 'openEditor raises the marker')
  assert.ok(claimAt < markAt, 'the marker follows the claim')
  assert.ok(markAt < hideAt, 'and both precede hideRing(), so no frame is left unguarded')
})
test('CSS, not only JavaScript, keeps the ring off an open editor', () => {
  // A stylesheet rule cannot be beaten by hover ordering, which is the failure mode the
  // desktop shell showed. Keep both layers: the guard stops the paint, this stops it if
  // the guard ever loses a race again.
  assert.match(source, /html\[data-dsr-editing\] \.dsr-ring \{ display: none !important; \}/,
    'the editing marker hides the ring')
  assert.match(source, /html\[data-dsr-editing\] \[class\*="_crumbCurrent"\] \{ visibility: hidden !important; \}/,
    'and still hides the crumb underneath')
})

test('every .dsr-input selector is scoped under .dsr-wrap', () => {
  // A <style> in <head> is global. dsh-sidebar-rail's settings card once carried a
  // bare .dsr-input rule; with the same class name it restyled this editor (88px wide,
  // 2px outline) - the double box. Keep every .dsr-input selector under our own wrapper
  // so a same-named class from another plugin can never match these rules again.
  const selectors = source.match(/(^|\n)\s*\.dsr-input(?=[\s:,.{])/g) ?? []
  assert.equal(selectors.length, 0, 'no bare .dsr-input selector is left')
  assert.match(source, /\.dsr-wrap \.dsr-input \{/)
  assert.match(source, /\.dsr-wrap \.dsr-input:focus-visible \{/)
})
