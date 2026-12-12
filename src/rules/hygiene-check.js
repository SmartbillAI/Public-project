/**
 * src/rules/hygiene-check.js
 * Spots console.log in src/, TODO/FIXME hotspots, large files,
 * and potential hardcoded secrets / tokens (redacted in output).
 */

const fs = require('fs');

function checkHygiene(targetDir, scanData) {
  const codeExtensions = ['.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs', '.py', '.go', '.rs', '.java'];
  
  const consoleLogs = [];
  const todos = [];
  const fixmes = [];
  const riskySecrets = [];
  const largeFiles = [];

  const secretPatterns = [
    { name: 'API Key / Token', regex: /(?:api[_-]?key|access[_-]?token|auth[_-]?token|bearer)\s*[:=]\s*['"`][a-zA-Z0-9_\-\.]{12,}['"`]/i },
    { name: 'Private Key / PEM', regex: /-----BEGIN (?:RSA|PRIVATE) KEY-----/i },
    { name: 'AWS Access Key', regex: /\bAKIA[0-9A-Z]{16}\b/ },
    { name: 'GitHub Token', regex: /\bghp_[a-zA-Z0-9]{36}\b/ },
    { name: 'Generic Secret assignment', regex: /(?:secret|password|passwd|pwd)\s*[:=]\s*['"`][^'"`\s]{6,}['"`]/i }
  ];

  const LARGE_FILE_THRESHOLD_BYTES = 250 * 1024; // 250 KB

  for (const file of scanData.files) {
    if (file.size > LARGE_FILE_THRESHOLD_BYTES) {
      largeFiles.push({
        file: file.relativePath,
        sizeKB: Math.round(file.size / 1024)
      });
    }

    if (!codeExtensions.includes(file.extension)) continue;

    let content = '';
    try {
      content = fs.readFileSync(file.fullPath, 'utf8');
    } catch (e) {
      continue;
    }

    const lines = content.split('\n');
    lines.forEach((lineText, idx) => {
      const lineNumber = idx + 1;

      // 1. console.log check (especially in src/ or generally)
      if (/\bconsole\.log\s*\(/.test(lineText)) {
        consoleLogs.push({
          file: file.relativePath,
          line: lineNumber,
          snippet: lineText.trim().substring(0, 60)
        });
      }

      // 2. TODO / FIXME
      if (/\bTODO\b/i.test(lineText)) {
        todos.push({
          file: file.relativePath,
          line: lineNumber,
          snippet: lineText.trim().substring(0, 60)
        });
      }
      if (/\bFIXME\b/i.test(lineText)) {
        fixmes.push({
          file: file.relativePath,
          line: lineNumber,
          snippet: lineText.trim().substring(0, 60)
        });
      }

      // 3. Secrets
      for (const pat of secretPatterns) {
        if (pat.regex.test(lineText)) {
          riskySecrets.push({
            file: file.relativePath,
            line: lineNumber,
            type: pat.name,
            snippet: '[REDACTED SECRET HIT]'
          });
        }
      }
    });
  }

  return {
    consoleLogs,
    todos,
    fixmes,
    riskySecrets,
    largeFiles
  };
}

module.exports = { checkHygiene };
