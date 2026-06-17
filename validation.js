(function attachValidation(root) {
  const MAX_NOTE_LENGTH = 240;

  function clamp(value, min, max) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return min;
    return Math.min(Math.max(parsed, min), max);
  }

  function sanitizeText(value) {
    return String(value || "")
      .replace(/[<>]/g, "")
      .replace(/javascript:/gi, "")
      .replace(/\son\w+=/gi, "")
      .slice(0, MAX_NOTE_LENGTH)
      .trim();
  }

  function validateSignals(rawSignals) {
    const signals = {
      identityExposure: clamp(rawSignals.identityExposure, 0, 100),
      devicePosture: clamp(rawSignals.devicePosture, 0, 100),
      behaviorConsistency: clamp(rawSignals.behaviorConsistency, 0, 100),
      networkExposure: clamp(rawSignals.networkExposure, 0, 100),
      credentialExposure: clamp(rawSignals.credentialExposure, 0, 100),
      locationVariance: clamp(rawSignals.locationVariance, 0, 100),
      profileNotes: sanitizeText(rawSignals.profileNotes)
    };

    return { valid: true, signals, errors: [] };
  }

  const validation = { MAX_NOTE_LENGTH, clamp, sanitizeText, validateSignals };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = validation;
  }

  root.SecurityValidation = validation;
})(typeof globalThis !== "undefined" ? globalThis : window);
