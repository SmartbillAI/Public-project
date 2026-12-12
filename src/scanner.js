/**
 * src/scanner.js
 * Scans files while ignoring .git, node_modules, dist, build, coverage, etc.
 */

const fs = require('fs');
const path = require('path');

const DEFAULT_IGNORE = [
  '.git',
  'node_modules',
  'dist',
  'build',
  'coverage',
  '.next',
  '.cache'
];

function scanRepository(dir, ignoreList = DEFAULT_IGNORE) {
  const files = [];
  const dirsToVisit = [dir];

  while (dirsToVisit.length > 0) {
    const currentDir = dirsToVisit.pop();
    let entries;

    try {
      entries = fs.readdirSync(currentDir, { withFileTypes: true });
    } catch (err) {
      continue;
    }

    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      const relativePath = path.relative(dir, fullPath);

      if (ignoreList.includes(entry.name) || ignoreList.some(ig => relativePath.split(path.sep).includes(ig))) {
        continue;
      }

      if (entry.isDirectory()) {
        dirsToVisit.push(fullPath);
      } else if (entry.isFile()) {
        let stats;
        try {
          stats = fs.statSync(fullPath);
        } catch (e) {
          stats = { size: 0 };
        }

        files.push({
          fullPath,
          relativePath,
          name: entry.name,
          size: stats.size,
          extension: path.extname(entry.name).toLowerCase()
        });
      }
    }
  }

  return {
    root: dir,
    files,
    totalFiles: files.length
  };
}

module.exports = { scanRepository, DEFAULT_IGNORE };
