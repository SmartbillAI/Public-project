#!/usr/bin/env node
/**
 * repo-doctor CLI entry point
 * Zero heavy dependencies, Node >= 18
 */

const fs = require('fs');
const path = require('path');
const { scanRepository } = require('../src/scanner');
const { checkEnv } = require('../src/rules/env-check');
const { checkHygiene } = require('../src/rules/hygiene-check');
const { generateReport } = require('../src/reporter');

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    targetDir: process.cwd(),
    json: false,
    safeReport: false,
    strict: false,
    help: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--json') {
      options.json = true;
    } else if (arg === '--safe-report' || arg === '--safe') {
      options.safeReport = true;
    } else if (arg === '--strict') {
      options.strict = true;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else if (!arg.startsWith('-')) {
      options.targetDir = path.resolve(process.cwd(), arg);
    }
  }

  return options;
}

function printHelp() {
  console.log(`
Repo Doctor (repo-doctor / repomedic)
"Run one command on any repo to spot dead/unused files, missing .env vars, risky code patterns, and broken config."

Usage:
  npx repo-doctor [target-dir] [options]
  repo-doctor [target-dir] [options]

Options:
  --json          Output raw results in JSON format
  --safe-report   Redact sensitive details for public sharing
  --strict        Fail with exit code 1 if health score < 80
  --help, -h      Show this help message
  `);
}

async function main() {
  const options = parseArgs();

  if (options.help) {
    printHelp();
    process.exit(0);
  }

  if (!fs.existsSync(options.targetDir)) {
    console.error(`Error: Target directory does not exist: ${options.targetDir}`);
    process.exit(1);
  }

  if (!options.json) {
    console.log(`\n🩺 Running Repo Doctor on: ${options.targetDir} ...\n`);
  }

  // 1. Scan files
  const scanData = scanRepository(options.targetDir);

  // 2. Run rule checks
  const envResults = checkEnv(options.targetDir, scanData);
  const hygieneResults = checkHygiene(options.targetDir, scanData);

  // 3. Compile report & score
  const report = generateReport({
    targetDir: options.targetDir,
    scanData,
    envResults,
    hygieneResults,
    options
  });

  if (options.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(report.formattedOutput);
  }

  if (options.strict && report.score < 80) {
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Fatal error in repo-doctor:', err);
  process.exit(1);
});
