import { quizzes } from '../src/quizzesData.js';

console.log('Quizz count:', quizzes.length);
let total = 0;
const allIds = [];
for (const q of quizzes) {
  const counts = {};
  for (const [lvl, arr] of Object.entries(q.levels || {})) counts[lvl] = arr.length;
  const sum = Object.values(counts).reduce((a, b) => a + b, 0);
  total += sum;
  console.log(`  ${q.slug} [${q.tag}] total=${sum} levels=${JSON.stringify(counts)}`);
  for (const [lvl, arr] of Object.entries(q.levels || {})) {
    for (const x of arr) allIds.push(`${q.slug}:${x.id}`);
  }
}
console.log('Total questions:', total);
console.log('ids unique:', allIds.length === new Set(allIds).size ? 'OK' : 'DUPLICATES: ' + allIds.filter((id, i) => allIds.indexOf(id) !== i).join(','));
