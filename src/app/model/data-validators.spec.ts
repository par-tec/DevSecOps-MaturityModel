import { parse } from 'yaml';
import { validateEvidence, validateProgress, validateTeams } from './data-validators';

const yaml11 = (text: string): any => parse(text, { schema: 'yaml-1.1' });

describe('data-validators', () => {
  describe('validateTeams', () => {
    it('accepts teams and drops unknown group members with a warning', () => {
      const result = validateTeams(
        yaml11('teams: [bcloud-baseline, bcloud-bot]\nteamGroups:\n  g: [bcloud-bot, ghost]\n')
      );
      expect(result.errors).toEqual([]);
      expect(result.value?.teams).toEqual(['bcloud-baseline', 'bcloud-bot']);
      expect(result.value?.teamGroups).toEqual({ g: ['bcloud-bot'] });
      expect(result.warnings.join()).toContain('ghost');
    });

    it('rejects missing, empty, duplicate or non-string teams', () => {
      expect(validateTeams(yaml11('foo: 1')).value).toBeNull();
      expect(validateTeams(yaml11('teams: []')).value).toBeNull();
      expect(validateTeams(yaml11('teams: [a, a]')).errors.join()).toContain('Duplicate');
      expect(validateTeams(yaml11('teams: [a, {b: 1}]')).value).toBeNull();
      expect(validateTeams(yaml11('teams: [a]\nteamGroups: [x]')).value).toBeNull();
    });
  });

  describe('validateProgress', () => {
    const text =
      'progress:\n' +
      '  uuid-1:  # Pinning of artifacts\n' +
      "    'Team A':\n" +
      "      'Started': 2026-12-15\n" +
      "      'Done': '2026-12-16'\n";

    it('accepts YAML dates and YYYY-MM-DD strings as Date', () => {
      const result = validateProgress(yaml11(text));
      expect(result.errors).toEqual([]);
      const team = result.value!['uuid-1']['Team A'];
      expect(team['Started']).toEqual(new Date('2026-12-15T00:00:00Z'));
      expect(team['Done']).toEqual(new Date('2026-12-16T00:00:00Z'));
    });

    it('warns about unknown activities, teams and states', () => {
      const result = validateProgress(yaml11(text), {
        teams: ['Team B'],
        activityUuids: ['uuid-2'],
        progressTitles: ['Started'],
      });
      expect(result.value).not.toBeNull();
      const warnings = result.warnings.join('\n');
      expect(warnings).toContain('uuid-1');
      expect(warnings).toContain('Team A');
      expect(warnings).toContain('Done');
    });

    it('accepts an empty section', () => {
      expect(validateProgress(yaml11('progress:\n')).value).toEqual({});
    });

    it('rejects bad structure and dates', () => {
      expect(validateProgress(yaml11('evidence: {}')).value).toBeNull();
      expect(validateProgress(yaml11('progress:\n  u: [a]')).value).toBeNull();
      const badDate = "progress:\n  u:\n    t:\n      s: 'soon'";
      expect(validateProgress(yaml11(badDate)).value).toBeNull();
    });
  });

  describe('validateEvidence', () => {
    const entry = (extra: string = ''): string =>
      'evidence:\n  uuid-1:\n    - id: e1\n      title: Scan\n      teams: [Team A]\n' + extra;

    it('normalizes evidenceRecorded to a YYYY-MM-DD string', () => {
      const result = validateEvidence(yaml11(entry('      evidenceRecorded: 2026-12-15\n')));
      expect(result.errors).toEqual([]);
      expect(result.value!['uuid-1'][0].evidenceRecorded).toBe('2026-12-15');
    });

    it('rejects entries without id, title or teams, and duplicate ids', () => {
      const check = (text: string) => validateEvidence(yaml11(text));
      expect(check('evidence:\n  u:\n    - title: x\n      teams: []').value).toBeNull();
      expect(check('evidence:\n  u:\n    - id: a\n      teams: []').value).toBeNull();
      expect(check('evidence:\n  u:\n    - id: a\n      title: x').value).toBeNull();
      const duplicate = entry('    - id: e1\n      title: y\n      teams: []\n');
      expect(check(duplicate).errors.join()).toContain('duplicate');
    });

    it('warns about unknown teams', () => {
      const result = validateEvidence(yaml11(entry()), { teams: ['Team B'] });
      expect(result.value).not.toBeNull();
      expect(result.warnings.join()).toContain('Team A');
    });
  });
});
