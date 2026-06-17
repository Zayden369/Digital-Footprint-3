(function attachSecurityConfig(root) {
  const RISK_LEVELS = [
    { name: "Low", min: 0, max: 24, color: "#22c55e", status: "Protected" },
    { name: "Medium", min: 25, max: 49, color: "#f59e0b", status: "Monitored" },
    { name: "High", min: 50, max: 74, color: "#ef4444", status: "Action required" },
    { name: "Critical", min: 75, max: 100, color: "#991b1b", status: "Immediate response" }
  ];

  const RISK_CATEGORIES = [
    {
      id: "identity",
      label: "Identity Risk",
      input: "identityExposure",
      weight: 0.2,
      direction: "higherIsRisk",
      description: "Public personal identifiers, social footprint, and discoverability."
    },
    {
      id: "device",
      label: "Device Risk",
      input: "devicePosture",
      weight: 0.16,
      direction: "lowerIsRisk",
      description: "Patch posture, trusted device consistency, and fingerprint confidence."
    },
    {
      id: "behavior",
      label: "Behavioral Risk",
      input: "behaviorConsistency",
      weight: 0.14,
      direction: "lowerIsRisk",
      description: "Anomalous sign-in cadence, session timing, and usage pattern mismatch."
    },
    {
      id: "network",
      label: "Network Risk",
      input: "networkExposure",
      weight: 0.16,
      direction: "higherIsRisk",
      description: "Risky Wi-Fi, VPN gaps, exposed network metadata, and hostile routing."
    },
    {
      id: "credential",
      label: "Credential Risk",
      input: "credentialExposure",
      weight: 0.22,
      direction: "higherIsRisk",
      description: "Password reuse, breach exposure, weak MFA coverage, and stale secrets."
    },
    {
      id: "location",
      label: "Location Risk",
      input: "locationVariance",
      weight: 0.12,
      direction: "higherIsRisk",
      description: "Unexpected locations, impossible travel, and location metadata leakage."
    }
  ];

  const ANALYSIS_STEPS = [
    "Analyzing identity footprint...",
    "Checking device signals...",
    "Evaluating behavioral data...",
    "Inspecting network exposure...",
    "Reviewing credential posture...",
    "Generating security report..."
  ];

  const INSIGHT_RULES = [
    {
      category: "credential",
      threshold: 45,
      text: "Password reuse or breached credential exposure may be increasing account takeover risk."
    },
    {
      category: "location",
      threshold: 40,
      text: "Unusual location activity identified across recent footprint signals."
    },
    {
      category: "device",
      threshold: 40,
      text: "Device fingerprint differs from the expected trusted baseline profile."
    },
    {
      category: "behavior",
      threshold: 35,
      text: "Behavioral pattern mismatch observed in session timing or activity cadence."
    },
    {
      category: "identity",
      threshold: 55,
      text: "Public identity exposure is broad enough to support targeted phishing attempts."
    },
    {
      category: "network",
      threshold: 45,
      text: "Network exposure suggests weak separation between trusted and risky environments."
    }
  ];

  const config = { RISK_LEVELS, RISK_CATEGORIES, ANALYSIS_STEPS, INSIGHT_RULES };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = config;
  }

  root.SecurityConfig = config;
})(typeof globalThis !== "undefined" ? globalThis : window);
