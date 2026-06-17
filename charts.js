(function attachCharts(root) {
  function clearCanvas(canvas) {
    const context = canvas.getContext("2d");
    context.clearRect(0, 0, canvas.width, canvas.height);
    return context;
  }

  function drawRiskGauge(canvas, score, color) {
    const context = clearCanvas(canvas);
    const centerX = canvas.width / 2;
    const centerY = canvas.height - 18;
    const radius = 92;
    const start = Math.PI;
    const end = Math.PI * 2;
    const valueEnd = start + (end - start) * (score / 100);

    context.lineWidth = 18;
    context.lineCap = "round";
    context.strokeStyle = "rgba(148, 163, 184, 0.25)";
    context.beginPath();
    context.arc(centerX, centerY, radius, start, end);
    context.stroke();

    context.strokeStyle = color;
    context.beginPath();
    context.arc(centerX, centerY, radius, start, valueEnd);
    context.stroke();

    context.fillStyle = "rgba(248, 250, 252, 0.75)";
    context.font = "600 12px Inter, system-ui, sans-serif";
    context.fillText("0", centerX - radius - 8, centerY + 3);
    context.fillText("100", centerX + radius - 16, centerY + 3);
  }

  function drawBreakdownChart(canvas, categories) {
    const context = clearCanvas(canvas);
    const padding = 54;
    const rowHeight = 46;
    const maxWidth = canvas.width - padding * 2;

    context.font = "700 14px Inter, system-ui, sans-serif";
    categories.forEach((category, index) => {
      const y = 40 + index * rowHeight;
      const width = Math.max((category.score / 100) * maxWidth, 6);

      context.fillStyle = "rgba(148, 163, 184, 0.18)";
      roundRect(context, padding, y, maxWidth, 18, 8);
      context.fill();

      context.fillStyle = category.level.color;
      roundRect(context, padding, y, width, 18, 8);
      context.fill();

      context.fillStyle = "#f8fafc";
      context.fillText(category.label, padding, y - 9);
      context.fillStyle = "#94a3b8";
      context.fillText(`${category.score}/100`, padding + maxWidth - 54, y - 9);
    });
  }

  function drawComparisonChart(canvas, metrics) {
    const context = clearCanvas(canvas);
    const labels = [
      ["Identity", metrics.identity],
      ["Device", metrics.device],
      ["Behavior", metrics.behavior],
      ["Network", metrics.network]
    ];
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2 + 12;
    const radius = 96;

    context.strokeStyle = "rgba(148, 163, 184, 0.22)";
    context.fillStyle = "rgba(37, 99, 235, 0.12)";
    for (let ring = 1; ring <= 4; ring += 1) {
      context.beginPath();
      context.arc(centerX, centerY, (radius / 4) * ring, 0, Math.PI * 2);
      context.stroke();
    }

    context.beginPath();
    labels.forEach(([, value], index) => {
      const angle = -Math.PI / 2 + index * (Math.PI * 2 / labels.length);
      const distance = radius * (value / 100);
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fillStyle = "rgba(37, 99, 235, 0.32)";
    context.strokeStyle = "#60a5fa";
    context.lineWidth = 2;
    context.fill();
    context.stroke();

    context.fillStyle = "#f8fafc";
    context.font = "700 13px Inter, system-ui, sans-serif";
    labels.forEach(([label, value], index) => {
      const angle = -Math.PI / 2 + index * (Math.PI * 2 / labels.length);
      const x = centerX + Math.cos(angle) * (radius + 34);
      const y = centerY + Math.sin(angle) * (radius + 26);
      context.textAlign = "center";
      context.fillText(label, x, y);
      context.fillStyle = "#94a3b8";
      context.fillText(`${value}%`, x, y + 17);
      context.fillStyle = "#f8fafc";
    });
    context.textAlign = "start";
  }

  function roundRect(context, x, y, width, height, radius) {
    const safeRadius = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + safeRadius, y);
    context.arcTo(x + width, y, x + width, y + height, safeRadius);
    context.arcTo(x + width, y + height, x, y + height, safeRadius);
    context.arcTo(x, y + height, x, y, safeRadius);
    context.arcTo(x, y, x + width, y, safeRadius);
    context.closePath();
  }

  root.SecurityCharts = { drawRiskGauge, drawBreakdownChart, drawComparisonChart };
})(typeof globalThis !== "undefined" ? globalThis : window);
