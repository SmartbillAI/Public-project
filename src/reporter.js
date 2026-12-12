/**
 * src/reporter.js
 * Generates health score (0-100), grade (A-D), and markdown/terminal output
 */

function generateReport({ targetDir, scanData, envResults, hygieneResults, options }) {
  let score = 100;
  const deductions = [];

  // Deductions calculation
  if (envResults.missingInExample.length > 0) {
    const penalty = envResults.missingInExample.length * 5;
    score -= penalty;
    deductions.push(`-${penalty} for ${envResults.missingInExample.length} env vars missing in .env.example`);
  }

  if (hygieneResults.riskySecrets.length > 0) {
    const penalty = hygieneResults.riskySecrets.length * 25;
    score -= penalty;
    deductions.push(`-${penalty} for ${hygieneResults.riskySecrets.length} potential hardcoded secret(s)`);
  }

  if (hygieneResults.consoleLogs.length > 0) {
    const penalty = Math.min(15, hygieneResults.consoleLogs.length * 2);
    score -= penalty;
    deductions.push(`-${penalty} for ${hygieneResults.consoleLogs.length} console.log statement(s)`);
  }

  if (hygieneResults.todos.length > 5) {
    score -= 5;
    deductions.push(`-5 for high TODO count (${hygieneResults.todos.length})`);
  }

  if (hygieneResults.largeFiles.length > 0) {
    const penalty = hygieneResults.largeFiles.length * 3;
    score -= penalty;
    deductions.push(`-${penalty} for ${hygieneResults.largeFiles.length} oversized file(s) (>250KB)`);
  }

  if (score < 0) score = 0;

  // Grade
  let grade = 'A';
  if (score < 60) grade = 'D';
  else if (score < 75) grade = 'C';
  else if (score < 90) grade = 'B';

  // Build formatted output
  const lines = [];
  lines.push('============================================================');
  lines.push(` 🩺  REPO DOCTOR HEALTH REPORT`);
  lines.push('============================================================');
  lines.push(` Target Directory : ${targetDir}`);
  lines.push(` Scanned Files    : ${scanData.totalFiles}`);
  lines.push(` Health Score     : ${score} / 100  [ Grade: ${grade} ]`);
  lines.push('------------------------------------------------------------');

  if (deductions.length > 0) {
    lines.push(' Deductions:');
    deductions.forEach(d => lines.push(`   • ${d}`));
    lines.push('------------------------------------------------------------');
  }

  // Env Section
  lines.push(' 🔐 Environment Variables Check:');
  lines.push(`   • Referenced in code : ${envResults.referencedVars.length}`);
  lines.push(`   • .env.example exists : ${envResults.hasExample ? 'Yes' : 'No'}`);
  if (envResults.missingInExample.length > 0) {
    lines.push(`   ⚠️  Missing in .env.example: ${envResults.missingInExample.join(', ')}`);
  } else {
    lines.push(`   ✅ All referenced env vars are documented.`);
  }

  lines.push('------------------------------------------------------------');

  // Hygiene Section
  lines.push(' 🧹 Code Hygiene & Security Check:');
  lines.push(`   • Potential Secrets  : ${hygieneResults.riskySecrets.length}`);
  lines.push(`   • console.log found  : ${hygieneResults.consoleLogs.length}`);
  lines.push(`   • TODOs / FIXMEs     : ${hygieneResults.todos.length} / ${hygieneResults.fixmes.length}`);
  lines.push(`   • Large Files (>250K): ${hygieneResults.largeFiles.length}`);

  if (hygieneResults.riskySecrets.length > 0) {
    lines.push('\n   🚨 Risky Secrets / Tokens Detected (Redacted):');
    hygieneResults.riskySecrets.forEach(sec => {
      lines.push(`      - ${sec.file}:${sec.line} [Type: ${sec.type}]`);
    });
  }

  if (hygieneResults.consoleLogs.length > 0 && !options.safeReport) {
    lines.push('\n   📝 Sample console.log occurrences:');
    hygieneResults.consoleLogs.slice(0, 5).forEach(log => {
      lines.push(`      - ${log.file}:${log.line} -> ${log.snippet}`);
    });
  }

  lines.push('============================================================');
  lines.push(' Fix Recommendations:');
  if (envResults.missingInExample.length > 0) {
    lines.push('   1. Add missing variables to your .env.example template.');
  }
  if (hygieneResults.riskySecrets.length > 0) {
    lines.push('   2. Move hardcoded API keys / secrets to environment variables immediately.');
  }
  if (hygieneResults.consoleLogs.length > 0) {
    lines.push('   3. Clean up debug console.log statements before merging to production.');
  }
  if (envResults.missingInExample.length === 0 && hygieneResults.riskySecrets.length === 0 && hygieneResults.consoleLogs.length === 0) {
    lines.push('   🎉 Excellent shape! No critical issues found.');
  }
  lines.push('============================================================\n');

  return {
    score,
    grade,
    deductions,
    scanSummary: {
      totalFiles: scanData.totalFiles
    },
    envResults,
    hygieneResults,
    formattedOutput: lines.join('\n')
  };
}

module.exports = { generateReport };
