const test = require("node:test");
const assert = require("node:assert/strict");
const { clamp, sanitizeText, validateSignals, MAX_NOTE_LENGTH } = require("../src/utils/validation");

test("clamps numeric input into an allowed range", () => {
  assert.equal(clamp("120", 0, 100), 100);
  assert.equal(clamp("-12", 0, 100), 0);
  assert.equal(clamp("not-number", 0, 100), 0);
});

test("sanitizes notes before display or report generation", () => {
  const dirty = "<img src=x onerror=alert(1)> javascript:alert(1)";
  const clean = sanitizeText(dirty);

  assert.equal(clean.includes("<"), false);
  assert.equal(clean.includes(">"), false);
  assert.equal(/javascript:/i.test(clean), false);
  assert.equal(/onerror=/i.test(clean), false);
});

test("limits note length and validates every signal", () => {
  const validation = validateSignals({
    identityExposure: 200,
    devicePosture: -1,
    behaviorConsistency: 50,
    networkExposure: 10,
    credentialExposure: 20,
    locationVariance: 30,
    profileNotes: "x".repeat(MAX_NOTE_LENGTH + 20)
  });

  assert.equal(validation.valid, true);
  assert.equal(validation.signals.identityExposure, 100);
  assert.equal(validation.signals.devicePosture, 0);
  assert.equal(validation.signals.profileNotes.length, MAX_NOTE_LENGTH);
});
