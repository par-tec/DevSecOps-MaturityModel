import { Injectable, inject } from '@angular/core';
import { stringify as yamlStringify } from 'yaml';
import { ALL_STORAGE_KEYS, StorageKey } from 'src/app/model/storage-keys';
import { YamlService } from '../yaml-loader/yaml-loader.service';
import { downloadYamlFile } from 'src/app/util/download';

export const BACKUP_FORMAT_VERSION = 1;

export interface StateBackup {
  dsommBackup: number;
  exportedAt: string;
  data: Partial<Record<StorageKey, string>>;
}

/**
 * Export, import and delete the whole application state kept in localStorage.
 *
 * Values are stored verbatim (each store keeps its own YAML/JSON format),
 * so a restore writes back exactly what was exported.
 */
@Injectable({ providedIn: 'root' })
export class StateBackupService {
  private yamlService = inject(YamlService);

  public hasStoredData(): boolean {
    return ALL_STORAGE_KEYS.some(key => localStorage.getItem(key) !== null);
  }

  public createBundle(now: Date = new Date()): StateBackup {
    const data: Partial<Record<StorageKey, string>> = {};
    for (const key of ALL_STORAGE_KEYS) {
      const value: string | null = localStorage.getItem(key);
      if (value !== null) data[key] = value;
    }
    return { dsommBackup: BACKUP_FORMAT_VERSION, exportedAt: now.toISOString(), data };
  }

  public exportBundle(): void {
    const bundle: StateBackup = this.createBundle();
    const date: string = bundle.exportedAt.substring(0, 10);
    downloadYamlFile(this.stringifyBundle(bundle), `dsomm-backup-${date}.yaml`);
  }

  /** Use the same YAML 1.1 schema as `YamlService.parse`, so string values round-trip. */
  public stringifyBundle(bundle: StateBackup): string {
    return yamlStringify(bundle, { schema: 'yaml-1.1' });
  }

  /**
   * Parse and validate a backup file.
   * @throws Error if the content is not a DSOMM backup
   */
  public parseBundle(text: string): StateBackup {
    let parsed: any;
    try {
      parsed = this.yamlService.parse(text);
    } catch (err: any) {
      throw new Error('The file is not valid YAML: ' + (err?.message || err));
    }
    if (!parsed || typeof parsed !== 'object' || parsed.dsommBackup === undefined) {
      throw new Error("The file is not a DSOMM backup (missing 'dsommBackup').");
    }
    if (parsed.dsommBackup !== BACKUP_FORMAT_VERSION) {
      throw new Error(`Unsupported backup format version: ${parsed.dsommBackup}`);
    }
    if (!parsed.data || typeof parsed.data !== 'object') {
      throw new Error("The backup has no 'data' section.");
    }

    const unknownKeys: string[] = Object.keys(parsed.data).filter(
      key => !ALL_STORAGE_KEYS.includes(key as StorageKey)
    );
    if (unknownKeys.length > 0) {
      throw new Error('The backup contains unknown keys: ' + unknownKeys.join(', '));
    }
    for (const [key, value] of Object.entries(parsed.data)) {
      if (typeof value !== 'string') {
        throw new Error(`The backup value for '${key}' is not a string.`);
      }
    }
    return parsed as StateBackup;
  }

  /**
   * Replace the local state with the backup content.
   * Keys absent from the backup are removed, so the result equals the exported state.
   */
  public restoreBundle(bundle: StateBackup): void {
    this.clearAll();
    for (const [key, value] of Object.entries(bundle.data)) {
      localStorage.setItem(key, value as string);
    }
  }

  /** Remove every key owned by this application, leaving other keys untouched. */
  public clearAll(): void {
    for (const key of ALL_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }
  }
}
