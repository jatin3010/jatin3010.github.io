import { measureBudget } from '../src/build/budget.ts';

const LIMIT = 300 * 1024;
const { bytes, files } = measureBudget('dist');
console.log(`Weight: ${(bytes / 1024).toFixed(1)} KB gzip of ${LIMIT / 1024} KB (${files.length} files)`);
if (bytes > LIMIT) process.exit(1);
