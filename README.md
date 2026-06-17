# Digital Footprint Command Center

A professional, privacy-first cybersecurity dashboard for evaluating digital footprint exposure. The app converts identity, device, behavioral, network, credential, and location signals into risk scores, trust metrics, and AI-style analyst insights.

## Features

- Enterprise SaaS-inspired cyber risk dashboard
- Weighted total risk score and trust score
- Identity, device, behavior, network, credential, and location risk categories
- Low, medium, high, and critical severity bands
- Canvas-based gauge, breakdown, and comparison visualizations
- Skeleton loading, empty, error, and copied-report states
- Local-only analysis with sanitized analyst notes
- Keyboard-friendly controls and screen-reader status updates

## Installation

```bash
npm install
```

No external runtime dependencies are required.

## Usage

```bash
npm start
```

Open `http://127.0.0.1:4173`.

## Folder Structure

```text
src/
  components/
    charts.js
  constants/
    security-config.js
  services/
    analysis-service.js
  styles/
    main.css
  utils/
    validation.js
tests/
  analysis-service.test.js
  validation.test.js
scripts/
  validate-project.js
```

## Security Features

- Strict Content Security Policy
- No unsafe `innerHTML` rendering
- Local-only processing with no API keys, tokens, or credentials
- Input clamping and analyst-note sanitization
- Defensive HTTP security headers in the local server

## Accessibility Features

- Semantic landmarks: `header`, `nav`, `main`, `section`, `article`, and `footer`
- Skip link, visible focus indicators, and logical tab order
- `aria-live` status updates for analysis and copy feedback
- Accessible labels and descriptions for range controls
- High-contrast dark theme aligned with WCAG AA expectations

## Performance Optimizations

- Dependency-free static architecture
- Canvas visualizations instead of heavyweight chart bundles
- No remote fonts, trackers, or third-party assets
- Minimal DOM updates through `replaceChildren`
- Lightweight loading skeletons and reduced-motion support

## Testing Instructions

```bash
npm run lint
npm run test
npm run build
```

Tests cover validation, sanitization, scoring logic, severity bands, match metrics, and insight generation.
