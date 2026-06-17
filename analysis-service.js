(function attachAnalysisService(root) {
  const config = typeof require === "function" ? require("../constants/security-config") : root.SecurityConfig;
  const validation = typeof require === "function" ? require("../utils/validation") : root.SecurityValidation;
  const { RISK_CATEGORIES, RISK_LEVELS, INSIGHT_RULES } = config;
  const { validateSignals } = validation;

  function scoreCategory(category, signals) {
    const value = signals[category.input];
    const risk = category.direction === "lowerIsRisk" ? 100 - value : value;
    return Math.round(Math.min(Math.max(risk, 0), 100));
  }

  function getRiskLevel(score) {
    return RISK_LEVELS.find((level) => score >= level.min && score <= level.max) || RISK_LEVELS[RISK_LEVELS.length - 1];
  }

  function calculateWeightedRisk(categoryScores) {
    const total = RISK_CATEGORIES.reduce((sum, category) => {
      return sum + categoryScores[category.id].score * category.weight;
    }, 0);
    return Math.round(total);
  }

  function calculateMatchMetrics(signals) {
    return {
      identity: Math.round(100 - signals.identityExposure * 0.72),
      device: signals.devicePosture,
      behavior: signals.behaviorConsistency,
      network: Math.round(100 - signals.networkExposure * 0.68)
    };
  }

  function buildInsights(categoryScores, signals) {
    const insights = INSIGHT_RULES
      .filter((rule) => categoryScores[rule.category].score >= rule.threshold)
      .map((rule) => ({
        severity: getRiskLevel(categoryScores[rule.category].score).name,
        category: categoryScores[rule.category].label,
        text: rule.text
      }));

    if (signals.profileNotes) {
      insights.push({
        severity: "Medium",
        category: "Analyst Note",
        text: `Analyst note considered: ${signals.profileNotes}`
      });
    }

    if (insights.length === 0) {
      insights.push({
        severity: "Low",
        category: "Security Baseline",
        text: "No critical exposure pattern detected. Continue monitoring MFA, device posture, and public data brokers."
      });
    }

    return insights;
  }

  function analyzeDigitalFootprint(rawSignals) {
    const validationResult = validateSignals(rawSignals);
    if (!validationResult.valid) {
      return { ok: false, errors: validationResult.errors };
    }

    const { signals } = validationResult;
    const categoryScores = RISK_CATEGORIES.reduce((scores, category) => {
      const score = scoreCategory(category, signals);
      scores[category.id] = {
        id: category.id,
        label: category.label,
        description: category.description,
        score,
        level: getRiskLevel(score)
      };
      return scores;
    }, {});

    const totalRisk = calculateWeightedRisk(categoryScores);
    const level = getRiskLevel(totalRisk);
    const trustScore = Math.max(0, 100 - totalRisk);
    const matchMetrics = calculateMatchMetrics(signals);
    const insights = buildInsights(categoryScores, signals);
    const topRisk = Object.values(categoryScores).sort((a, b) => b.score - a.score)[0];

    return {
      ok: true,
      signals,
      categories: Object.values(categoryScores),
      totalRisk,
      trustScore,
      level,
      matchMetrics,
      insights,
      status: level.status,
      executiveSummary: `${topRisk.label} is the highest contributor at ${topRisk.score}/100. Overall posture is ${level.name.toLowerCase()} with a ${trustScore}% trust score.`
    };
  }

  const service = {
    scoreCategory,
    getRiskLevel,
    calculateWeightedRisk,
    calculateMatchMetrics,
    buildInsights,
    analyzeDigitalFootprint
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = service;
  }

  root.AnalysisService = service;
})(typeof globalThis !== "undefined" ? globalThis : window);
