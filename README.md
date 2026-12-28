# EU Cyber Resilience Act (CRA) Readiness GitHub Action

[![EU CRA Readiness](https://craforge.org/api/badge/sherifs83/eu-cra-check-action.svg)](https://craforge.org/?repo=sherifs83/eu-cra-check-action)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Automatically check any GitHub repository against **10 technical controls of the EU Cyber Resilience Act (Regulation (EU) 2024/2847)** on every Pull Request and push:

- **Article 14 Vulnerability & Incident Reporting Readiness** *(mandatory 24h CSIRT/ENISA early warning active since 11 September 2026)*
- **17 Lockfile & Manifest Formats for CycloneDX 1.5 SBOMs** (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lock`, `go.mod` with MVS deduplication, `Cargo.lock`, `poetry.lock`, `uv.lock`, `composer.lock`, `Gemfile.lock`, `pom.xml`, `*.cdx.json`)
- **Live OSV.dev & CISA KEV Known Vulnerability Check** *(all actively exploited CISA KEV matches are surfaced unmasked for free)*
- **Interactive CycloneDX 1.5 VEX Triage & Browser-Local ENISA 24h Kit** (`https://craforge.org/enisa`)
- **Rich GitHub Job Summary + Pull Request Scorecard Comment + Embeddable Live README Badge**

Powered by **[CRAForge](https://craforge.org)** — automated DevSecOps SBOM/VEX, 24/7 Article 14 KEV Watchdog, and customer-owned 10-year GitHub Release archiving ahead of **11 December 2027**.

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
| `component-count` | Total runtime dependencies indexed for CycloneDX 1.5 SBOM readiness. |
| `report-url` | Direct URL to your repository's diagnostic scorecard & VEX workbench on CRAForge. |
| `passport-url` | Direct URL to your EU CRA Trust Center preview on CRAForge. |

---

## Free Tools & Full Documentation

- **Instant Zero-Install Web Scanner & VEX Workbench:** [https://craforge.org](https://craforge.org) *(supports private lockfiles in Frankfurt RAM — zero source code uploaded)*
- **Free Browser-Local ENISA 24h Report Generator & Self-Hostable Trust HTML Exporter:** [https://craforge.org/enisa](https://craforge.org/enisa)
- **Live Unlocked Lockfile Sample Pack (`axios/axios` with real SHA-512 hashes & SPDX licenses):** [https://craforge.org/sample-pack](https://craforge.org/sample-pack)
- **Synthetic EU CRA Trust Center Demo:** [https://craforge.org/trust/kestrel-demo](https://craforge.org/trust/kestrel-demo)
- **Org-Wide DevSecOps Plans (up to 15 / 50 / unlimited repos, GDPR DPA & EU SCCs):** [https://craforge.org/pricing](https://craforge.org/pricing)

## License

MIT © [CRAForge](https://craforge.org)
