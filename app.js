(function bootstrapDashboard(root) {
  const { ANALYSIS_STEPS } = root.SecurityConfig;
  const { analyzeDigitalFootprint } = root.AnalysisService;
  const { drawRiskGauge, drawBreakdownChart, drawComparisonChart } = root.SecurityCharts;

  const elements = {
    form: document.querySelector("#analysisForm"),
    loadingState: document.querySelector("#loadingState"),
    emptyState: document.querySelector("#emptyState"),
    dashboard: document.querySelector("#dashboard"),
    errorState: document.querySelector("#errorState"),
    analysisSteps: document.querySelector("#analysisSteps"),
    analysisStatus: document.querySelector("#analysisStatus"),
    riskGauge: document.querySelector("#riskGauge"),
    breakdownChart: document.querySelector("#breakdownChart"),
    comparisonChart: document.querySelector("#comparisonChart"),
    categories: document.querySelector("#riskCategories"),
    insightList: document.querySelector("#insightList"),
    copyReport: document.querySelector("#copyReport"),
    copyStatus: document.querySelector("#copyStatus")
  };

  let latestReport = null;

  function readSignals() {
    return Object.fromEntries(new FormData(elements.form).entries());
  }

  function setVisible(target) {
    [elements.loadingState, elements.emptyState, elements.dashboard, elements.errorState].forEach((panel) => {
      panel.hidden = panel !== target;
    });
  }

  function updateOutputs() {
    elements.form.querySelectorAll("input[type='range']").forEach((input) => {
      const output = document.querySelector(`#${input.id}Output`);
      if (output) output.textContent = `${input.value}%`;
    });
  }

  function showLoading() {
    setVisible(elements.loadingState);
    elements.analysisSteps.replaceChildren();
    ANALYSIS_STEPS.forEach((step, index) => {
      const item = document.createElement("li");
      item.textContent = step;
      item.style.animationDelay = `${index * 120}ms`;
      elements.analysisSteps.appendChild(item);
    });
    elements.analysisStatus.textContent = "Analysis in progress.";
  }

  function renderReport(report) {
    latestReport = report;
    setVisible(elements.dashboard);
    setText("#executiveSummary", report.executiveSummary);
    setText("#riskScore", String(report.totalRisk));
    setText("#riskLevel", report.level.name);
    setText("#totalRiskScore", `${report.totalRisk}/100`);
    setText("#totalRiskTrend", `${report.level.name} exposure`);
    setText("#trustScore", `${report.trustScore}%`);
    setText("#threatLevel", report.level.name);
    setText("#securityStatus", report.status);
    setText("#statusLabel", report.status);

    drawRiskGauge(elements.riskGauge, report.totalRisk, report.level.color);
    drawBreakdownChart(elements.breakdownChart, report.categories);
    drawComparisonChart(elements.comparisonChart, report.matchMetrics);
    renderCategories(report.categories);
    renderInsights(report.insights);
    elements.analysisStatus.textContent = `Analysis complete. Threat level ${report.level.name}.`;
  }

  function renderCategories(categories) {
    elements.categories.replaceChildren();
    categories.forEach((category) => {
      const card = document.createElement("article");
      card.className = "risk-card";
      card.setAttribute("aria-label", `${category.label}: ${category.level.name}`);

      const heading = document.createElement("h3");
      heading.textContent = category.label;

      const meta = document.createElement("p");
      meta.textContent = category.description;

      const score = document.createElement("strong");
      score.textContent = `${category.score}/100`;
      score.style.color = category.level.color;

      const level = document.createElement("span");
      level.className = "level-pill";
      level.textContent = category.level.name;
      level.style.borderColor = category.level.color;

      const progress = document.createElement("span");
      progress.className = "progress-bar";
      progress.setAttribute("aria-hidden", "true");
      const fill = document.createElement("span");
      fill.style.width = `${category.score}%`;
      fill.style.background = category.level.color;
      progress.appendChild(fill);

      card.append(heading, meta, score, level, progress);
      elements.categories.appendChild(card);
    });
  }

  function renderInsights(insights) {
    elements.insightList.replaceChildren();
    insights.forEach((insight) => {
      const article = document.createElement("article");
      article.className = "insight-card";

      const badge = document.createElement("span");
      badge.className = "level-pill";
      badge.textContent = insight.severity;

      const title = document.createElement("h4");
      title.textContent = insight.category;

      const text = document.createElement("p");
      text.textContent = insight.text;

      article.append(badge, title, text);
      elements.insightList.appendChild(article);
    });
  }

  function setText(selector, value) {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  }

  function runAnalysis(event) {
    event.preventDefault();
    showLoading();

    root.setTimeout(() => {
      try {
        const report = analyzeDigitalFootprint(readSignals());
        if (!report.ok) {
          setVisible(elements.errorState);
          return;
        }
        renderReport(report);
      } catch (error) {
        setVisible(elements.errorState);
        elements.analysisStatus.textContent = "Analysis failed.";
      }
    }, 620);
  }

  function copyReportSummary() {
    if (!latestReport) return;
    const reportText = [
      "Digital Footprint Risk Report",
      `Risk: ${latestReport.totalRisk}/100 (${latestReport.level.name})`,
      `Trust Score: ${latestReport.trustScore}%`,
      `Status: ${latestReport.status}`,
      ...latestReport.insights.map((insight) => `- ${insight.category}: ${insight.text}`)
    ].join("\n");

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(reportText).then(() => {
        elements.copyStatus.textContent = "Report copied to clipboard.";
      }).catch(() => {
        elements.copyStatus.textContent = "Copy unavailable in this browser.";
      });
      return;
    }

    elements.copyStatus.textContent = "Copy unavailable in this browser.";
  }

  elements.form.addEventListener("input", updateOutputs);
  elements.form.addEventListener("submit", runAnalysis);
  elements.copyReport.addEventListener("click", copyReportSummary);
  updateOutputs();
})(window);
