/**
 * src/rules/env-check.js
 * Detects process.env / import.meta.env variables referenced in code
 * and compares them against .env.example or .env
 */

const fs = require('fs');
const path = require('path');

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return new Set();
  const content = fs.readFileSync(filePath, 'utf8');
  const keys = new Set();
  for (const line of content.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([A-Za-z0-9_]+)=/);
    if (match) {
      keys.add(match[1]);
    }
  }
  return keys;
}

function checkEnv(targetDir, scanData) {
  const codeExtensions = ['.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs', '.vue', '.svelte'];
  const referencedVars = new Map(); // varName -> Array of { file, line }

  const envRegexes = [
    /\bprocess\.env\.([A-Z0-9_]+)\b/g,
    /\bimport\.meta\.env\.([A-Z0-9_]+)\b/g
  ];

  for (const file of scanData.files) {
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
      for (const regex of envRegexes) {
        regex.lastIndex = 0;
        let match;
        while ((match = regex.exec(lineText)) !== null) {
          const varName = match[1];
          if (!referencedVars.has(varName)) {
            referencedVars.set(varName, []);
          }
          referencedVars.get(varName).push({
            file: file.relativePath,
            line: lineNumber
          });
        }
      }
    });
  }

  // Check against .env.example / .env
  const examplePath = path.join(targetDir, '.env.example');
  const envPath = path.join(targetDir, '.env');
  const exampleKeys = parseEnvFile(examplePath);
  const actualEnvKeys = parseEnvFile(envPath);

  const missingInExample = [];
  const missingInEnv = [];

  for (const [varName] of referencedVars) {
    if (exampleKeys.size > 0 && !exampleKeys.has(varName)) {
      missingInExample.push(varName);
    }
    if (actualEnvKeys.size > 0 && !actualEnvKeys.has(varName)) {
      missingInEnv.push(varName);
    }
  }

  return {
    referencedVars: Array.from(referencedVars.keys()),
    referencedDetails: Object.fromEntries(referencedVars),
    hasExample: fs.existsSync(examplePath),
    hasEnv: fs.existsSync(envPath),
    missingInExample,
    missingInEnv
  };
}

module.exports = { checkEnv };
