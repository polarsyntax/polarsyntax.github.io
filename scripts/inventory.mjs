import { Ajv2020 } from 'ajv/dist/2020.js';
import { readFileSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

function requireField(condition, message) {
  if (!condition) throw new Error(message);
}

function required(text, label) {
  requireField(
    typeof text === 'string' && text.trim() && !text.includes('\0'),
    'Missing or invalid ' + label,
  );
  return text;
}

function unique(ids, label) {
  const seen = new Set();
  for (const id of ids) {
    required(id, label);
    requireField(!seen.has(id), 'Duplicate ' + label + ' ' + id);
    seen.add(id);
  }
  return seen;
}

export function readReport(path) {
  if (!path) throw new Error('Supply the path to docs/THIRD_PARTY_LICENSES.json');
  const read = (file) => JSON.parse(readFileSync(file, 'utf8'));
  const schema = read(join(dirname(path), 'THIRD_PARTY_LICENSES.schema.json'));
  requireField(
    schema.$id === 'motivateme-third-party-licenses-v1' &&
      schema.$schema === 'https://json-schema.org/draft/2020-12/schema',
    'Expected the Android v1 draft 2020-12 schema',
  );
  const validate = new Ajv2020().compile(schema);
  return { report: read(path), validate };
}

function projectLink(value) {
  if (!value) return null;
  required(value, 'project URL');
  const url = new URL(value);
  requireField(
    ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password && !url.search,
    'Review unsafe project URL',
  );
  url.protocol = 'https:';
  return url.href;
}

// Detect truncated copies of the reviewed texts. New or revised licenses need human review.
const reviewedLengths = {
  'Apache-2.0': 11357,
  'BSD-3-Clause': 1732,
  'BSD-3-Clause-ThreeTenBP': 1520,
  'BSD-3-Clause-Utf8Safe': 1575,
  'BSL-1.0': 1337,
};

function publicLicense({ id, name, spdxIdentifier, text }) {
  requireField(/^[\w.+-]+$/.test(id), 'Unsupported license ID ' + id);
  required(text, id + ' license text');
  if (Object.hasOwn(reviewedLengths, id))
    requireField(
      text.replaceAll('\r\n', '\n').length === reviewedLengths[id],
      'Incomplete or changed license text for ' + id,
    );
  return { id, name, spdxIdentifier, text };
}

function archiveFiles(c, archiveTexts) {
  const files = [];
  for (const [kind, list] of [
    ['License', c.licenseFiles],
    ['NOTICE', c.noticeFiles],
  ]) {
    for (const file of list) {
      requireField(file && typeof file === 'object', c.id + ' invalid ' + kind + ' record');
      const { archive, scope, text } = file;
      requireField(
        ['development', 'release-input'].includes(scope),
        c.id + ' unsupported file scope ' + scope,
      );
      required(text, c.id + ' ' + kind + ' text');
      if (scope === 'development') continue;
      requireField(
        typeof archive === 'string' &&
          /^[\w.+-]+\.(aar|jar)$/.test(archive) &&
          (!c.artifactFiles || c.artifactFiles.includes(archive)),
        c.id + ' invalid archive ' + archive,
      );
      let index = archiveTexts.indexOf(text);
      if (index < 0) index = archiveTexts.push(text) - 1;
      files.push({ kind, archive, number: index + 1 });
    }
  }
  return files;
}

export function project(report, validate, review = false) {
  requireField(validate(report), 'Invalid v1 report: ' + JSON.stringify(validate.errors));
  const {
    schemaVersion,
    productId,
    platform,
    applicationVersion,
    buildIdentifier,
    components,
    licenses,
    unresolvedIssues,
  } = report;
  requireField(
    schemaVersion === 1 && productId === 'motivateme' && platform === 'android',
    'Expected MotivateMe Android schemaVersion 1',
  );
  required(applicationVersion, 'release version');
  required(buildIdentifier, 'build identifier');
  requireField(components.length && licenses.length, 'Empty inventory');
  const ids = unique(
    components.map((c) => c.id),
    'component ID',
  );
  const texts = unique(
    licenses.map((l) => l.id),
    'license ID',
  );
  unique(
    unresolvedIssues.map((i) => i.id),
    'issue ID',
  );
  for (const issue of unresolvedIssues) {
    requireField(ids.has(issue.componentId), 'Unknown issue component ' + issue.componentId);
    required(issue.severity, 'issue severity');
  }
  if (!review)
    requireField(
      !unresolvedIssues.length,
      'Publication blocked by ' + unresolvedIssues.length + ' unresolved issue(s)',
    );
  const archiveTexts = [];
  const entries = [];
  for (const c of components) {
    const { id, name, origin: o, licenseIds, copyrightNotices } = c;
    required(name, id + ' name');
    const maven = o.type === 'maven';
    requireField(maven || o.type === 'asset', id + ' unsupported origin ' + o.type);
    const pending =
      c.verificationStatus !== 'verified' || (o.status != null && o.status !== 'verified');
    requireField(
      !pending || (review && !maven && unresolvedIssues.some((i) => i.componentId === id)),
      id + ' is not verified',
    );
    unique(licenseIds, id + ' license reference');
    requireField(!maven || licenseIds.length, id + ' missing license');
    for (const key of licenseIds) requireField(texts.has(key), id + ' unknown license ' + key);
    for (const evidence of c.licenseEvidence) {
      requireField(evidence != null, id + ' invalid license evidence');
      if (evidence.licenseId != null)
        requireField(
          licenseIds.includes(evidence.licenseId),
          id + ' unmatched evidence ' + evidence.licenseId,
        );
      if (evidence.verificationStatus != null)
        requireField(
          evidence.verificationStatus === 'verified',
          id + ' unverified license evidence',
        );
    }
    const coordinates = [];
    if (maven) {
      const coordinate = [o.groupId, o.artifactId, o.version]
        .map((v) => required(v, id + ' coordinate'))
        .join(':');
      const resolved = c.resolvedArtifactCoordinates ?? [];
      requireField(Array.isArray(resolved), id + ' invalid resolved coordinates');
      for (const value of new Set([coordinate, ...resolved])) {
        requireField(
          /^[\w.+-]+:[\w.+-]+:[\w.+-]+$/.test(value),
          id + ' invalid coordinate ' + value,
        );
        coordinates.push(value);
      }
    }
    if (!c.includedInReleaseArtifact || pending) continue;
    const files = archiveFiles(c, archiveTexts);
    const embedded = [o.embeddedUpstreamProject, o.embeddedUpstreamVersion]
      .filter((x) => x != null)
      .map((x) => required(x, id + ' embedded attribution'))
      .join(' ');
    entries.push({
      name,
      coordinates,
      project: projectLink(o.projectUrl ?? o.sourceUrl),
      embedded,
      licenseIds,
      copyrightNotices,
      files,
    });
  }
  requireField(entries.length, 'No verified release components');
  return {
    applicationVersion,
    buildIdentifier,
    entries,
    archiveTexts,
    licenses: licenses.map(publicLicense),
  };
}

// Validate and serialize completely before replacing a previous snapshot.
export function save({ report, validate }, path, review = false) {
  const data = project(report, validate, review);
  mkdirSync(dirname(path), { recursive: true });
  const temp = path + '.tmp';
  writeFileSync(temp, JSON.stringify(data, null, 2) + '\n');
  renameSync(temp, path);
  console.log(
    data.entries.length +
      ' entries, ' +
      data.licenses.length +
      ' license texts, ' +
      data.archiveTexts.length +
      ' distinct archive texts',
  );
}
