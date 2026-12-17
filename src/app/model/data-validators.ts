import { EvidenceData, EvidenceEntry } from './evidence-store';
import { Progress, ProgressTitle, TeamGroups, TeamNames, Uuid } from './types';

/**
 * Validation of the YAML sections a user can upload or edit by hand:
 * `teams:`/`teamGroups:`, `progress:` and `evidence:`.
 *
 * Errors block the import. Warnings describe data that is stored but not shown
 * (unknown team, activity or progress state).
 */
export interface ValidationResult<T> {
  value: T | null;
  errors: string[];
  warnings: string[];
}

/** Known names, used only to produce warnings */
export interface ValidationContext {
  teams?: TeamNames;
  activityUuids?: Uuid[];
  progressTitles?: ProgressTitle[];
}

export interface TeamsSection {
  teams: TeamNames;
  teamGroups: TeamGroups;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** Accept a Date (YAML 1.1 timestamp) or a YYYY-MM-DD string */
function toDate(value: unknown): Date | null {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  if (typeof value === 'string' && DATE_RE.test(value)) {
    const date = new Date(value + 'T00:00:00Z');
    return isNaN(date.getTime()) ? null : date;
  }
  return null;
}

/** Return a YYYY-MM-DD string from a Date or a date string */
function toDateString(value: unknown): string | null {
  const date = toDate(value);
  return date ? date.toISOString().substring(0, 10) : null;
}

function warnUnknown(
  warnings: string[],
  kind: string,
  names: Set<string>,
  known: string[] | undefined
): void {
  if (!known) return;
  const unknown = [...names].filter(name => !known.includes(name));
  if (unknown.length > 0) {
    warnings.push(`Unknown ${kind} (stored but not shown): ${unknown.join(', ')}`);
  }
}

export function validateTeams(parsed: any): ValidationResult<TeamsSection> {
  const errors: string[] = [];
  const warnings: string[] = [];

  const teams: unknown = parsed?.teams;
  if (!Array.isArray(teams) || teams.length === 0) {
    return { value: null, errors: ['`teams:` must be a non-empty list of team names'], warnings };
  }
  const badTeams = teams.filter(team => typeof team !== 'string' || !team.trim());
  if (badTeams.length > 0) {
    errors.push('Team names must be non-empty strings: ' + JSON.stringify(badTeams));
  }
  const duplicates = teams.filter((team, i) => teams.indexOf(team) !== i);
  if (duplicates.length > 0) {
    errors.push('Duplicate team names: ' + [...new Set(duplicates)].join(', '));
  }

  const teamGroups: TeamGroups = {};
  const groups: unknown = parsed?.teamGroups;
  if (groups !== undefined && groups !== null && !isPlainObject(groups)) {
    errors.push('`teamGroups:` must map group names to lists of team names');
  } else if (groups) {
    for (const [group, members] of Object.entries(groups)) {
      if (!Array.isArray(members)) {
        errors.push(`Team group '${group}' must be a list of team names`);
        continue;
      }
      const unknown = members.filter(member => !teams.includes(member));
      if (unknown.length > 0) {
        warnings.push(`Team group '${group}': unknown teams removed: ${unknown.join(', ')}`);
      }
      teamGroups[group] = members.filter(member => teams.includes(member));
    }
  }

  if (errors.length > 0) return { value: null, errors, warnings };
  return { value: { teams: teams as TeamNames, teamGroups }, errors, warnings };
}

export function validateProgress(
  parsed: any,
  ctx: ValidationContext = {}
): ValidationResult<Progress> {
  const errors: string[] = [];
  const warnings: string[] = [];

  const section: unknown = parsed?.progress;
  if (isPlainObject(parsed) && 'progress' in parsed && section == null) {
    return { value: {}, errors, warnings }; // `progress:` with no entries
  }
  if (!isPlainObject(section)) {
    return { value: null, errors: ['The YAML needs a top-level `progress:` map'], warnings };
  }

  const progress: Progress = {};
  const teamNames = new Set<string>();
  const titles = new Set<string>();

  for (const [uuid, activity] of Object.entries(section)) {
    if (!isPlainObject(activity)) {
      errors.push(`progress.${uuid}: expected a map of team names`);
      continue;
    }
    progress[uuid] = {};
    for (const [team, states] of Object.entries(activity)) {
      teamNames.add(team);
      if (!isPlainObject(states)) {
        errors.push(`progress.${uuid}.${team}: expected a map of progress state: date`);
        continue;
      }
      progress[uuid][team] = {};
      for (const [title, value] of Object.entries(states)) {
        titles.add(title);
        const date = toDate(value);
        if (!date) {
          errors.push(`progress.${uuid}.${team}.${title}: '${value}' is not a YYYY-MM-DD date`);
          continue;
        }
        progress[uuid][team][title] = date;
      }
    }
  }

  warnUnknown(warnings, 'activity UUIDs', new Set(Object.keys(progress)), ctx.activityUuids);
  warnUnknown(warnings, 'teams', teamNames, ctx.teams);
  warnUnknown(warnings, 'progress states', titles, ctx.progressTitles);

  if (errors.length > 0) return { value: null, errors, warnings };
  return { value: progress, errors, warnings };
}

export function validateEvidence(
  parsed: any,
  ctx: ValidationContext = {}
): ValidationResult<EvidenceData> {
  const errors: string[] = [];
  const warnings: string[] = [];

  const section: unknown = parsed?.evidence;
  if (isPlainObject(parsed) && 'evidence' in parsed && section == null) {
    return { value: {}, errors, warnings }; // `evidence:` with no entries
  }
  if (!isPlainObject(section)) {
    return { value: null, errors: ['The YAML needs a top-level `evidence:` map'], warnings };
  }

  const evidence: EvidenceData = {};
  const teamNames = new Set<string>();
  const ids = new Set<string>();

  for (const [uuid, entries] of Object.entries(section)) {
    if (!Array.isArray(entries)) {
      errors.push(`evidence.${uuid}: expected a list of evidence entries`);
      continue;
    }
    evidence[uuid] = [];
    entries.forEach((entry: any, i: number) => {
      const where = `evidence.${uuid}[${i}]`;
      if (!isPlainObject(entry)) {
        errors.push(`${where}: expected a map`);
        return;
      }
      if (typeof entry['id'] !== 'string' || !entry['id']) {
        errors.push(`${where}: missing \`id\``);
        return;
      }
      if (ids.has(entry['id'])) {
        errors.push(`${where}: duplicate id '${entry['id']}'`);
        return;
      }
      ids.add(entry['id']);
      if (typeof entry['title'] !== 'string' || !entry['title']) {
        errors.push(`${where}: missing \`title\``);
        return;
      }
      const teams: unknown = entry['teams'];
      if (!Array.isArray(teams) || !teams.every(team => typeof team === 'string')) {
        errors.push(`${where}: \`teams\` must be a list of team names`);
        return;
      }
      teams.forEach(team => teamNames.add(team));

      const normalized: EvidenceEntry = { ...(entry as any) };
      if (entry['evidenceRecorded'] !== undefined) {
        const date = toDateString(entry['evidenceRecorded']);
        if (!date) {
          errors.push(`${where}: \`evidenceRecorded\` is not a YYYY-MM-DD date`);
          return;
        }
        normalized.evidenceRecorded = date;
      }
      evidence[uuid].push(normalized);
    });
  }

  warnUnknown(warnings, 'activity UUIDs', new Set(Object.keys(evidence)), ctx.activityUuids);
  warnUnknown(warnings, 'teams', teamNames, ctx.teams);

  if (errors.length > 0) return { value: null, errors, warnings };
  return { value: evidence, errors, warnings };
}
