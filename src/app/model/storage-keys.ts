/**
 * Registry of every localStorage key owned by this application.
 *
 * Used by the backup service (export/import) and by "Delete all local data",
 * so that keys of other applications on the same origin are left untouched.
 */
export const STORAGE_KEYS = {
  progress: 'progress',
  evidence: 'evidence',
  metaTeams: 'meta.teams',
  metaTeamGroups: 'meta.teamGroups',
  metaProgressDefinitions: 'meta.progressDefinitions',
  settingsDateFormat: 'settings.dateformat',
  settingsMaxLevel: 'settings.maxlevel',
  settingsModelUrl: 'settings.modelUrl',
  theme: 'theme',
  reportConfig: 'ReportConfig',
  menuIsOpen: 'state.menuIsOpen',
  legacyDataset: 'dataset',
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

export const ALL_STORAGE_KEYS: StorageKey[] = Object.values(STORAGE_KEYS);
