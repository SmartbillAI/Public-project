# ShopEase E-Commerce Public Project & Repo Doctor

> **"Run one command on any repo to spot dead/unused files, missing .env vars, risky code patterns, and broken config—and generate a clean fix summary or patch."**

---

## 🚀 Quickstart (`repo-doctor` / `repomedic`)

Run instantly with `npx` (no permanent global installation required):

```bash
npx repo-doctor
```

Or target any directory and use flags:

```bash
npx repo-doctor ./my-project --safe-report
```

---

## ✨ Features

- **Repo Health Score (0–100) & Grade (A to D)**: Instant health assessment of your codebase.
- **Environment Variable Audit**: Automatically scans code for `process.env` and `import.meta.env` variables compared against `.env.example`.
- **Secret & Hygiene Scan**: Detects leftover `console.log` statements, `TODO`/`FIXME` hotspots, oversized files (>250KB), and potential hardcoded API keys/tokens with **Redacted Hit** output for safe sharing.
- **Zero-Heavy-Dependency**: Built with pure Node.js (>=18), extremely fast and lightweight.

---

## 🛠️ CLI Options

| Flag | Description |
| :--- | :--- |
| `[target-dir]` | Path to target repository directory (defaults to current working directory) |
| `--json` | Output raw health report in JSON format |
| `--safe-report` (or `--safe`) | Redact sensitive details for public sharing |
| `--strict` | Exit with error code `1` if health score is below 80 |
| `--help`, `-h` | Display CLI help menu |

---

## ShopEase Features
- Featured products catalog
- Interactive shopping cart (Add, Remove, Quantity management)
- Total price calculation
- Simulated checkout flow
- Responsive CSS grid layout

## Running Locally
Simply open `index.html` in any web browser.

## License
Apache 2.0
