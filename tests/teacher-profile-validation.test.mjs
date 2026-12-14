import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateTeacherProfile } from '../src/features/dashboard/utils/teacher-profile-validation.ts';

const valid = { specialty: 'Inglés de Negocios, Fonética', bio: 'Docente certificada con experiencia en inglés de negocios.' };

test('accepts a complete profile', () => {
  assert.equal(validateTeacherProfile(valid), null);
});

test('rejects empty or whitespace-only specialty', () => {
  assert.match(validateTeacherProfile({ ...valid, specialty: '' }), /especialidad es obligatoria/);
  assert.match(validateTeacherProfile({ ...valid, specialty: '   ' }), /especialidad es obligatoria/);
  assert.match(validateTeacherProfile({ ...valid, specialty: ' , , ' }), /especialidad es obligatoria/);
});

test('rejects empty or whitespace-only bio', () => {
  assert.match(validateTeacherProfile({ ...valid, bio: '' }), /biografía académica es obligatoria/);
  assert.match(validateTeacherProfile({ ...valid, bio: '   ' }), /biografía académica es obligatoria/);
});

test('rejects specialty and bio over the backend length limits', () => {
  assert.match(
    validateTeacherProfile({ ...valid, specialty: 'a'.repeat(121) }),
    /especialidad no puede superar los 120/,
  );
  assert.match(
    validateTeacherProfile({ ...valid, bio: 'a'.repeat(501) }),
    /biografía académica no puede superar los 500/,
  );
});

test('trims surrounding whitespace before validating lengths', () => {
  assert.equal(
    validateTeacherProfile({ specialty: '  Inglés General  ', bio: '  ' + 'a'.repeat(500) + '  ' }),
    null,
  );
});
