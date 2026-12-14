import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { project, readReport, save } from './inventory.mjs';

const { report, validate } = readReport(process.argv[2]);
const preview = project(report, validate, true);
const libraries = report.components.filter((c) => c.origin.type === 'maven');
const files = libraries.flatMap((c) => c.licenseFiles);
console.table({
  libraries: libraries.length,
  direct: libraries.filter((c) => c.directDependency).length,
  transitive: libraries.filter((c) => c.directDependency === false).length,
  archives: libraries.flatMap((c) => c.artifactFiles).length,
  assets: report.components.length - libraries.length,
  licenses: files.length,
  development: files.filter((f) => f.scope === 'development').length,
  notices: libraries.flatMap((c) => c.noticeFiles).length,
  issues: report.unresolvedIssues.length,
});
assert.deepEqual(
  preview.licenses.map((l) => [l.id, l.text]),
  report.licenses.map((l) => [l.id, l.text]),
);
for (const c of libraries.filter((c) => c.includedInReleaseArtifact)) {
  const entry = preview.entries.find((e) => e.coordinates.includes(c.id.slice('maven:'.length)));
  assert(entry, c.id);
  assert.deepEqual(entry.licenseIds, c.licenseIds);
  assert.deepEqual(entry.copyrightNotices, c.copyrightNotices);
  const releaseFiles = [...c.licenseFiles, ...c.noticeFiles].filter(
    (f) => f.scope === 'release-input',
  );
  assert.deepEqual(
    entry.files.map((f) => preview.archiveTexts[f.number - 1]),
    releaseFiles.map((f) => f.text),
  );
}

// Exercise the importer in isolation. Never write fixtures to a site data directory.
const sample = structuredClone({
  ...report,
  components: [libraries[0]],
  unresolvedIssues: [],
  sourceRevision: null,
  reportMetadata: { generatedAtUtc: null, workingTreeModified: null },
});
const item = sample.components[0];
item.licenseIds = sample.licenses.map((l) => l.id);
const notice = {
  archive: item.artifactFiles[0],
  scope: 'release-input',
  text: 'Notice <example> & credits\n  second line\n',
};
item.noticeFiles = [notice, { ...notice, scope: 'development', text: 'lint only' }];
const snapshot = project(sample, validate);
assert.deepEqual(snapshot.entries[0].licenseIds, item.licenseIds);
assert(!snapshot.archiveTexts.includes('lint only'));
const link = snapshot.entries[0].files.at(-1);
assert.equal(link.kind, 'NOTICE');
assert.equal(snapshot.archiveTexts[link.number - 1], notice.text);
for (const [change, error] of [
  [(r) => delete r.reportMetadata, /Invalid v1/],
  [(r) => (r.schemaVersion = 2), /Invalid v1/],
  [(r) => (r.productId = 'other'), /Invalid v1/],
  [(r) => (r.platform = 'ios'), /Android/],
  [(r) => r.components.push(item), /Duplicate component/],
  [(r) => r.licenses.push(r.licenses[0]), /Duplicate license/],
  [(r) => r.components[0].licenseIds.push('missing'), /unknown license/],
  [(r) => (r.licenses[0].text = null), /license text/],
  [(r) => (r.components[0].verificationStatus = 'unresolved'), /not verified/],
  [(r) => (r.components[0].origin.projectUrl = 'javascript:alert(1)'), /unsafe project/],
  [(r) => (r.components[0].noticeFiles[0].text = ' '), /NOTICE text/],
  [(r) => (r.components[0].noticeFiles[0].scope = 'unexpected'), /unsupported file scope/],
]) {
  const bad = structuredClone(sample);
  change(bad);
  assert.throws(() => project(bad, validate), error);
}

const dir = mkdtempSync(join(tmpdir(), 'inventory-'));
const path = join(dir, 'snapshot.json');
try {
  save({ report: sample, validate }, path);
  const original = readFileSync(path, 'utf8');
  sample.unresolvedIssues.push({ id: 'test', componentId: item.id, severity: 'release-blocker' });
  assert.throws(() => save({ report: sample, validate }, path), /Publication blocked/);
  if (report.unresolvedIssues.length)
    assert.throws(() => save({ report, validate }, path), /Publication blocked/);
  assert.equal(readFileSync(path, 'utf8'), original);
} finally {
  unlinkSync(path);
  rmdirSync(dir);
}
console.log('Android inventory tests passed');
