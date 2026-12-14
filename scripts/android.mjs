import { readReport, save } from './inventory.mjs';

const [, , mode, path, approval] = process.argv;
const input = readReport(path);
if (mode === 'review') {
  console.warn(
    'Local review only. Open issues:',
    input.report.unresolvedIssues.map((i) => i.id),
  );
  save(input, '.review/android.json', true);
  const { build } = await import('astro');
  await build({ outDir: '.review/dist', vite: { define: { __LOCAL_REVIEW__: true } } });
} else if (mode === 'import' && approval === '--approved') {
  save(input, 'approved/motivateme/android.json');
} else {
  throw new Error(
    'For a reviewed, cleared report use npm run import:android -- <report> --approved',
  );
}
