import fs from 'node:fs';

const COMMENT_MARKER = '<!-- craforge-eu-cra-check -->';

function appendOutput(name, value) {
  const outFile = process.env.GITHUB_OUTPUT;
  if (!outFile) return;
  const safe = String(value ?? '').replace(/[\r\n]+/g, ' ');
  fs.appendFileSync(outFile, `${name}=${safe}\n`, 'utf8');
}

function appendSummary(markdown) {
  const summaryFile = process.env.GITHUB_STEP_SUMMARY;
  if (!summaryFile) return;
  fs.appendFileSync(summaryFile, `${markdown}\n`, 'utf8');
}

function statusIcon(status) {
  if (status === 'PASS') return '✅ PASS';
  if (status === 'PARTIAL') return '⚠️ PARTIAL';
  return '❌ FAIL';
}

function buildMarkdownReport(report, baseUrl) {
  const fullName = report.repo?.fullName || process.env.INPUT_REPOSITORY || 'unknown/repo';
  const [owner, name] = fullName.split('/');
  const reportUrl = `${baseUrl}/?repo=${encodeURIComponent(fullName)}`;
  const passportUrl = `${baseUrl}/trust/preview?repo=${encodeURIComponent(fullName)}`;
  const badgeUrl = `${baseUrl}/api/badge/${owner}/${name}.svg`;

  const score = Number(report.score ?? 0);
  const grade = String(report.riskGrade || 'UNKNOWN');
  const compCount = Number(report.summary?.componentCount ?? 0);
  const vulnCount = Number(report.summary?.vulnerabilityCount ?? 0);
  const critHigh = Number(report.summary?.criticalHighCount ?? 0);
  const passed = Number(report.summary?.controlsPassed ?? 0);
  const total = Number(report.summary?.controlsTotal ?? 10);
  const daysLeft = report.deadlines?.daysToFullEnforcement ?? '';

  const controlsRows = (report.controls || [])
    .map(
      (c) =>
        `| ${statusIcon(c.status)} | **${String(c.title || '').replace(/\|/g, '\\|')}** (${String(c.article || '')}) | ${String(c.finding || '').replace(/\|/g, '\\|')} |`
    )
    .join('\n');

  return `${COMMENT_MARKER}
## 🛡️ EU Cyber Resilience Act (2024/2847) Readiness Report

[![EU CRA Readiness](${badgeUrl})](${reportUrl})

| Metric | Result |
| :--- | :--- |
| **Repository** | \`${fullName}\` |
| **CRA Readiness Score** | **${score} / 100** (\`${grade}\`) |
| **CRA Controls Passed** | **${passed} / ${total}** |
| **Indexed SBOM Components** | **${compCount}** |
| **Known CVEs (OSV.dev)** | **${vulnCount}** (${critHigh} Critical/High) |
| **Full Enforcement Deadline** | 11 December 2027${daysLeft ? ` (${daysLeft} days remaining)` : ''} |

### 10-Control Regulation (EU) 2024/2847 Matrix
| Status | Control | Observed Finding |
| :--- | :--- | :--- |
${controlsRows}

---

🔗 **Live Links:** [Full Diagnostic Scorecard](${reportUrl}) · [EU CRA Trust Passport Preview](${passportUrl}) · [10-Control Checklist](${baseUrl}/eu-cra-checklist)

<sub>Powered by <a href="${baseUrl}">CRAForge</a> — Automated SBOM, 24/7 Article 14 CISA KEV Watchdog &amp; 10-Year Archive for Regulation (EU) 2024/2847.</sub>
`;
}

async function upsertPrComment(markdown) {
  const token = process.env.GITHUB_TOKEN;
  const eventPath = process.env.GITHUB_EVENT_PATH;
  const repoFull = process.env.GITHUB_REPOSITORY;
  if (!token || !eventPath || !repoFull || !fs.existsSync(eventPath)) return;

  let eventData;
  try {
    eventData = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
  } catch {
    return;
  }

  const prNumber = eventData?.pull_request?.number;
  if (!prNumber) return;

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'eu-cra-check-action/1.0',
    'Content-Type': 'application/json',
  };

  const listRes = await fetch(
    `https://api.github.com/repos/${repoFull}/issues/${prNumber}/comments?per_page=50`,
    { headers }
  );
  if (!listRes.ok) {
    console.log(`::warning::Skipping PR comment (GitHub API HTTP ${listRes.status}). Grant pull-requests: write to enable.`);
    return;
  }
  const comments = await listRes.json();
  const existing = Array.isArray(comments)
    ? comments.find((c) => typeof c.body === 'string' && c.body.includes(COMMENT_MARKER))
    : null;

  if (existing) {
    await fetch(`https://api.github.com/repos/${repoFull}/issues/comments/${existing.id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ body: markdown }),
    });
  } else {
    await fetch(`https://api.github.com/repos/${repoFull}/issues/${prNumber}/comments`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ body: markdown }),
    });
  }
}

async function main() {
  const repository = (process.env.INPUT_REPOSITORY || process.env.GITHUB_REPOSITORY || '').trim();
  const failBelow = Number(process.env.INPUT_FAIL_BELOW_SCORE || '0');
  const commentPr = String(process.env.INPUT_COMMENT_PR || 'true').toLowerCase() === 'true';
  const baseUrl = (process.env.INPUT_API_BASE_URL || 'https://craforge.org').replace(/\/+$/, '');

  if (!repository || !repository.includes('/')) {
    console.error('::error::Input "repository" must be in owner/repo format.');
    process.exit(1);
  }

  console.log(`Scanning ${repository} against EU Cyber Resilience Act (Regulation (EU) 2024/2847)...`);

  const res = await fetch(`${baseUrl}/api/scan`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'eu-cra-check-action/1.0',
    },
    body: JSON.stringify({ repo: repository }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`::error::CRAForge scan failed (HTTP ${res.status}): ${data.error || 'Unknown error'}`);
    process.exit(1);
  }

  const score = Number(data.score ?? 0);
  const riskGrade = String(data.riskGrade || 'UNKNOWN');
  const vulnCount = Number(data.summary?.vulnerabilityCount ?? 0);
  const critHighCount = Number(data.summary?.criticalHighCount ?? 0);
  const compCount = Number(data.summary?.componentCount ?? 0);
  const reportUrl = `${baseUrl}/?repo=${encodeURIComponent(data.repo?.fullName || repository)}`;
  const passportUrl = `${baseUrl}/trust/preview?repo=${encodeURIComponent(data.repo?.fullName || repository)}`;

  appendOutput('score', score);
  appendOutput('risk-grade', riskGrade);
  appendOutput('vulnerability-count', vulnCount);
  appendOutput('critical-high-count', critHighCount);
  appendOutput('component-count', compCount);
  appendOutput('report-url', reportUrl);
  appendOutput('passport-url', passportUrl);

  const md = buildMarkdownReport(data, baseUrl);
  appendSummary(md);

  if (commentPr) {
    await upsertPrComment(md).catch((err) => {
      console.log(`::warning::Could not post PR comment: ${err.message}`);
    });
  }

  console.log(`EU CRA Readiness Score: ${score}/100 (${riskGrade})`);
  console.log(`SBOM Components: ${compCount} | Known OSV CVEs: ${vulnCount} (${critHighCount} Critical/High)`);
  console.log(`Live Scorecard: ${reportUrl}`);
  console.log(`Trust Passport Preview: ${passportUrl}`);

  if (failBelow > 0 && score < failBelow) {
    console.error(`::error::EU CRA readiness score (${score}/100) is below required threshold (${failBelow}/100).`);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(`::error::${err.message || err}`);
  process.exit(1);
});
