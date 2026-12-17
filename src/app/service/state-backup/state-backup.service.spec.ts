import { TestBed } from '@angular/core/testing';
import { StateBackupService } from './state-backup.service';
import { YamlService } from '../yaml-loader/yaml-loader.service';
import { ALL_STORAGE_KEYS, STORAGE_KEYS } from 'src/app/model/storage-keys';

describe('StateBackupService', () => {
  let service: StateBackupService;
  const FOREIGN_KEY = 'another-app.key';

  const sample: Record<string, string> = {
    [STORAGE_KEYS.progress]:
      "progress:\n  uuid-1:  # Activity\n    'Team A':\n      'Started': 2024-01-02\n",
    [STORAGE_KEYS.evidence]: 'evidence: {}\n',
    [STORAGE_KEYS.settingsMaxLevel]: '3',
    [STORAGE_KEYS.settingsDateFormat]: '"en-GB"',
    [STORAGE_KEYS.theme]: 'dark',
    [STORAGE_KEYS.menuIsOpen]: 'false',
    [STORAGE_KEYS.metaTeams]: 'teams:\n  - yes\n  - "on"\n',
    // YAML 1.1 reads bare yes/no/on/off as booleans: the backup must keep them as strings
    [STORAGE_KEYS.legacyDataset]: 'yes',
  };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [StateBackupService, YamlService] });
    service = TestBed.inject(StateBackupService);
  });

  afterEach(() => localStorage.clear());

  it('round-trips the stored state through a YAML backup', () => {
    for (const [key, value] of Object.entries(sample)) localStorage.setItem(key, value);

    const text: string = service.stringifyBundle(service.createBundle());
    localStorage.clear();
    service.restoreBundle(service.parseBundle(text));

    for (const [key, value] of Object.entries(sample)) {
      expect(localStorage.getItem(key)).toBe(value);
    }
  });

  it('restore replaces keys absent from the backup', () => {
    localStorage.setItem(STORAGE_KEYS.theme, 'dark');
    const text: string = service.stringifyBundle(service.createBundle());

    localStorage.setItem(STORAGE_KEYS.evidence, 'evidence: {}\n');
    service.restoreBundle(service.parseBundle(text));

    expect(localStorage.getItem(STORAGE_KEYS.theme)).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEYS.evidence)).toBeNull();
  });

  it('rejects files that are not backups', () => {
    expect(() => service.parseBundle('progress: {}\n')).toThrow(/dsommBackup/);
    expect(() => service.parseBundle('dsommBackup: 99\ndata: {}\n')).toThrow(/version/);
    expect(() => service.parseBundle('dsommBackup: 1\n')).toThrow(/data/);
    expect(() => service.parseBundle('key: [unclosed\n')).toThrow(/not valid YAML/);
  });

  it('rejects unknown keys and non-string values', () => {
    expect(() => service.parseBundle('dsommBackup: 1\ndata:\n  evil: x\n')).toThrow(/unknown/);
    expect(() => service.parseBundle('dsommBackup: 1\ndata:\n  theme: [1]\n')).toThrow(
      /not a string/
    );
  });

  it('clearAll removes only keys owned by the application', () => {
    for (const key of ALL_STORAGE_KEYS) localStorage.setItem(key, 'x');
    localStorage.setItem(FOREIGN_KEY, 'keep');

    service.clearAll();

    for (const key of ALL_STORAGE_KEYS) expect(localStorage.getItem(key)).toBeNull();
    expect(localStorage.getItem(FOREIGN_KEY)).toBe('keep');
    expect(service.hasStoredData()).toBe(false);
  });
});
