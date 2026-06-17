const test = require("node:test");
const assert = require("node:assert/strict");
const { RISK_CATEGORIES } = require("../src/constants/security-config");
const {
  analyzeDigitalFootprint,
  calculateMatchMetrics,
  getRiskLevel,
  scoreCategory
} = require("../src/services/analysis-service");

const baselineSignals = {
  identityExposure: 58,
  devicePosture: 72,
  behaviorConsistency: 81,
  networkExposure: 42,
  credentialExposure: 36,
  locationVariance: 28,
  profileNotes: ""
};

test("analyzes a digital footprint with weighted category scores", () => {
  const report = analyzeDigitalFootprint(baselineSignals);

  assert.equal(report.ok, true);
  assert.equal(report.totalRisk, 37);
  assert.equal(report.trustScore, 63);
  assert.equal(report.level.name, "Medium");
  assert.equal(report.categories.length, RISK_CATEGORIES.length);
  assert.ok(report.insights.length >= 1);
});

test("scores lower-confidence signals as higher risk", () => {
  const deviceCategory = RISK_CATEGORIES.find((category) => category.id === "device");
  const behaviorCategory = RISK_CATEGORIES.find((category) => category.id === "behavior");

  assert.equal(scoreCategory(deviceCategory, { devicePosture: 20 }), 80);
  assert.equal(scoreCategory(behaviorCategory, { behaviorConsistency: 91 }), 9);
});

test("maps risk levels to enterprise severity bands", () => {
  assert.equal(getRiskLevel(10).name, "Low");
  assert.equal(getRiskLevel(30).name, "Medium");
  assert.equal(getRiskLevel(65).name, "High");
  assert.equal(getRiskLevel(88).name, "Critical");
});

test("calculates comparison metrics without exceeding bounds", () => {
  const metrics = calculateMatchMetrics({
    identityExposure: 100,
    devicePosture: 65,
    behaviorConsistency: 70,
    networkExposure: 100
  });

  assert.deepEqual(metrics, {
    identity: 28,
    device: 65,
    behavior: 70,
    network: 32
  });
});

test("high credential exposure generates a credential insight", () => {
  const report = analyzeDigitalFootprint({
    ...baselineSignals,
    credentialExposure: 90
  });

  assert.ok(report.insights.some((insight) => insight.category === "Credential Risk"));
  assert.ok(report.totalRisk >= 49);
});
