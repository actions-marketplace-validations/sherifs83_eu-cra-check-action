# EU Cyber Resilience Act (CRA) Readiness GitHub Action

[![EU CRA 2024/2847](https://craforge.org/api/trust-badge/nordcloud-demo.svg)](https://craforge.org/trust/nordcloud-demo)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Automatically check any public GitHub repository against **10 technical controls of the EU Cyber Resilience Act (Regulation (EU) 2024/2847)** on every Pull Request and push:

- **Article 14 Vulnerability & Incident Reporting Readiness** *(active since 11 September 2026)*
- **CycloneDX 1.5 SBOM Dependency Manifest Coverage** (`npm`, `Python`, `Go`, `Rust`, `Java`, `PHP`, `Ruby`)
- **Live OSV.dev & CISA KEV Known Vulnerability Check**
- **Automated `SECURITY.md`, Dependency Locking, CI Security Gates & Signed Release Checks**
- **Rich GitHub Job Summary + Pull Request Scorecard Comment + Embeddable Live README Badge**

Powered by **[CRAForge](https://craforge.org)** — automated DevSecOps SBOM, 24/7 Article 14 KEV Watchdog, and 10-year SHA-256 release archiving for software teams selling into Europe ahead of **11 December 2027**.

---

## Quick Start (30 Seconds)

Create `.github/workflows/eu-cra-check.yml` in your repository:

```yaml
name: EU CRA Readiness Check

on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: '0 8 * * 1' # Weekly Monday check

permissions:
  contents: read
  pull-requests: write # Optional: enables automated PR summary comments

jobs:
  eu-cra:
    runs-on: ubuntu-latest
    steps:
      - name: Run EU Cyber Resilience Act Readiness Check
        uses: sherifs83/eu-cra-check-action@v1
        with:
          fail-below-score: '0' # Set e.g. '70' to enforce a minimum CRA score in CI
          comment-pr: 'true'
```

---

## Embed a Live EU CRA Readiness Badge in Your README

Add this 1-line live SVG badge to your `README.md` (replace `OWNER/REPO` with your repository):

```markdown
[![EU CRA Readiness](https://craforge.org/api/badge/OWNER/REPO.svg)](https://craforge.org/?repo=OWNER/REPO)
```

---

## Inputs

| Input | Required | Default | Description |
| :--- | :---: | :--- | :--- |
| `repository` | No | `${{ github.repository }}` | Public GitHub repository (`owner/repo`) to evaluate. |
| `fail-below-score` | No | `'0'` | Fail the workflow if CRA readiness score falls below this threshold (`0` = advisory mode). |
| `comment-pr` | No | `'true'` | Post or update a single EU CRA readiness scorecard comment on Pull Requests. |
| `api-base-url` | No | `'https://craforge.org'` | CRAForge API endpoint. |

## Outputs

| Output | Description |
| :--- | :--- |
| `score` | EU CRA readiness score (`0–100`). |
| `risk-grade` | Risk level (`READY`, `MODERATE`, `HIGH`, `CRITICAL`). |
| `vulnerability-count` | Total OSV.dev CVEs detected across indexed manifests. |
| `critical-high-count` | Count of Critical and High severity vulnerabilities. |
| `component-count` | Total dependencies indexed for CycloneDX 1.5 SBOM readiness. |
| `report-url` | Direct URL to your repository's diagnostic scorecard on CRAForge. |
| `passport-url` | Direct URL to your hosted EU CRA Trust Passport preview. |

---

## Need Continuous 24/7 Article 14 KEV Monitoring & 10-Year SBOM Archiving?

- Try the instant zero-install web scanner: **[https://craforge.org](https://craforge.org)**
- Explore an interactive Verified EU CRA Trust Passport demo: **[https://craforge.org/trust/nordcloud-demo](https://craforge.org/trust/nordcloud-demo)**
- Review the full 10-control Regulation (EU) 2024/2847 checklist: **[https://craforge.org/eu-cra-checklist](https://craforge.org/eu-cra-checklist)**
- Self-serve B2B SaaS plans (14-day full refund guarantee): **[https://craforge.org/pricing](https://craforge.org/pricing)**

## License

MIT © [CRAForge](https://craforge.org)
