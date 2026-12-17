import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');
const rulesText = fs.readFileSync(rulesPath, 'utf8');
const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

test('firestore.rules enforces default-deny catch-all and rules_version 2', () => {
  assert.match(rulesText, /rules_version\s*=\s*'2'/);
  assert.match(rulesText, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});

test('every blueprint collection has a corresponding match block in firestore.rules', () => {
  const expectedPrefixes = [
    'settings',
    'services',
    'technologies',
    'projects',
    'project_categories',
    'pricing_plans',
    'calculator_modules',
    'team_members',
    'testimonials',
    'faqs',
    'inquiries',
    'newsletter_subscribers',
    'admins',
    'users/{userId}/public',
    'users/{userId}/private',
    'audit_logs',
    'media_assets',
  ];
  for (const prefix of expectedPrefixes) {
    assert.ok(
      rulesText.includes(`match /${prefix}/`),
      `Missing match block for ${prefix}`,
    );
  }
  assert.equal(Object.keys(blueprint.firestore).length, 17);
});

test('Dirty Dozen security invariants are encoded in firestore.rules', () => {
  assert.match(rulesText, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesText, /affectedKeys\(\)\.hasOnly/);
  assert.match(rulesText, /keys\(\)\.hasOnly/);
  assert.match(rulesText, /existing\(\)\.status == 'published'/);
  assert.match(rulesText, /allow update, delete: if false;/);
  assert.match(rulesText, /incoming\(\)\.authorId == request\.auth\.uid/);
  assert.match(rulesText, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rulesText, /sizeBytes <= 2097152/);
});
