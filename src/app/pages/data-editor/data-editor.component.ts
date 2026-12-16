import {
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
  ChangeDetectionStrategy,
  WritableSignal,
} from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { TextFieldModule } from '@angular/cdk/text-field';
import { TopHeaderComponent } from '../../component/top-header/top-header.component';
import {
  DialogInfo,
  ModalMessageComponent,
} from 'src/app/component/modal-message/modal-message.component';
import { LoaderService } from 'src/app/service/loader/data-loader.service';
import { YamlService } from 'src/app/service/yaml-loader/yaml-loader.service';
import { StateBackupService } from 'src/app/service/state-backup/state-backup.service';
import { DataStore } from 'src/app/model/data-store';
import {
  ValidationContext,
  ValidationResult,
  validateEvidence,
  validateProgress,
  validateTeams,
} from 'src/app/model/data-validators';
import { perfNow } from 'src/app/util/util';

export type SectionKey = 'teams' | 'progress' | 'evidence';

export interface SectionStatus {
  errors: string[];
  warnings: string[];
}

export interface EditorSection {
  key: SectionKey;
  label: string;
  text: WritableSignal<string>;
  original: WritableSignal<string>;
  status: WritableSignal<SectionStatus>;
  editable: WritableSignal<boolean>;
}

const VALIDATE_DELAY_MS = 300;
export const BUTTON_REPLACE = 'Replace';
export const BUTTON_BACKUP_AND_REPLACE = 'Backup and replace';

/**
 * Edit the browser-stored teams, progress and evidence as YAML.
 * The text has the same format as the downloaded and uploaded files.
 * Apply replaces the stored data of the section.
 */
@Component({
  selector: 'app-data-editor',
  templateUrl: './data-editor.component.html',
  styleUrls: ['./data-editor.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    TopHeaderComponent,
    MatTabsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    TextFieldModule,
  ],
})
export class DataEditorComponent implements OnInit, OnDestroy {
  private loader = inject(LoaderService);
  private yamlService = inject(YamlService);
  private backup = inject(StateBackupService);
  modal = inject(ModalMessageComponent);

  readonly dataStore = signal<DataStore | null>(null);
  readonly sections: EditorSection[] = [
    this.makeSection('teams', 'Teams'),
    this.makeSection('progress', 'Progress'),
    this.makeSection('evidence', 'Evidence'),
  ];
  readonly loaded = computed(() => this.dataStore() !== null);

  private timers: Partial<Record<SectionKey, ReturnType<typeof setTimeout>>> = {};

  ngOnInit(): void {
    this.loader
      .load()
      .then((dataStore: DataStore) => {
        this.dataStore.set(dataStore);
        this.sections.forEach(section => {
          this.revert(section);
          if (section.key === 'teams') {
            section.editable.set(dataStore.meta?.allowChangeTeamNameInBrowser !== false);
          }
        });
      })
      .catch(err => {
        this.modal.openDialog(new DialogInfo(err.message, 'An error occurred'));
      });
  }

  ngOnDestroy(): void {
    Object.values(this.timers).forEach(timer => clearTimeout(timer));
  }

  private makeSection(key: SectionKey, label: string): EditorSection {
    return {
      key,
      label,
      text: signal(''),
      original: signal(''),
      status: signal({ errors: [], warnings: [] }),
      editable: signal(true),
    };
  }

  /** YAML text of the data currently in effect */
  currentText(key: SectionKey): string {
    const ds = this.dataStore();
    const texts: Record<SectionKey, () => string> = {
      teams: () => ds?.meta?.asStorableYamlString() || '',
      progress: () => ds?.progressStore?.asYamlString() || 'progress:\n',
      evidence: () => ds?.evidenceStore?.asYamlString() || 'evidence: {}\n',
    };
    return texts[key]();
  }

  isChanged(section: EditorSection): boolean {
    return section.text() !== section.original();
  }

  canApply(section: EditorSection): boolean {
    return section.editable() && this.isChanged(section) && section.status().errors.length === 0;
  }

  onInput(section: EditorSection, event: Event): void {
    section.text.set((event.target as HTMLTextAreaElement).value);
    clearTimeout(this.timers[section.key]);
    this.timers[section.key] = setTimeout(() => this.validate(section), VALIDATE_DELAY_MS);
  }

  private context(): ValidationContext {
    const ds = this.dataStore();
    return {
      teams: ds?.meta?.teams,
      activityUuids: ds?.activityStore?.getAllActivities().map(activity => activity.uuid),
      progressTitles: ds?.meta ? Object.keys(ds.meta.progressDefinition) : undefined,
    };
  }

  /** Parse and validate the section text, update its status, and return the result */
  validate(section: EditorSection): ValidationResult<any> {
    clearTimeout(this.timers[section.key]);
    let parsed: any;
    try {
      parsed = this.yamlService.parse(section.text());
    } catch (err: any) {
      const message: string = String(err?.message || err).split('\n')[0];
      const result = { value: null, errors: ['YAML syntax: ' + message], warnings: [] };
      section.status.set(result);
      return result;
    }

    const validators: Record<SectionKey, () => ValidationResult<any>> = {
      teams: () => validateTeams(parsed),
      progress: () => validateProgress(parsed, this.context()),
      evidence: () => validateEvidence(parsed, this.context()),
    };
    const result: ValidationResult<any> = validators[section.key]();
    section.status.set({ errors: result.errors, warnings: result.warnings });
    return result;
  }

  revert(section: EditorSection): void {
    clearTimeout(this.timers[section.key]);
    const text: string = this.currentText(section.key);
    section.text.set(text);
    section.original.set(text);
    section.status.set({ errors: [], warnings: [] });
  }

  copy(section: EditorSection): void {
    navigator.clipboard?.writeText(section.text()).catch(err => {
      console.warn(`${perfNow()}: Copy to clipboard failed`, err);
    });
  }

  apply(section: EditorSection): void {
    const result = this.validate(section);
    if (result.value === null || !this.canApply(section)) return;

    const info = new DialogInfo(
      `Replace the ${section.label.toLowerCase()} stored in this browser with the edited YAML?` +
        '\n\nData not in the edited text is removed.',
      `Replace ${section.label.toLowerCase()}`
    );
    info.buttons = ['Cancel', BUTTON_BACKUP_AND_REPLACE, BUTTON_REPLACE];
    this.modal
      .openDialog(info)
      .afterClosed()
      .subscribe((button: string) => {
        if (button === BUTTON_BACKUP_AND_REPLACE) this.backup.exportBundle();
        if (button === BUTTON_REPLACE || button === BUTTON_BACKUP_AND_REPLACE) {
          this.store(section.key, result.value);
          this.reloadPage();
        }
      });
  }

  /** Replace the stored data of a section */
  store(key: SectionKey, value: any): void {
    const ds = this.dataStore();
    console.log(`${perfNow()}: Data editor: replacing ${key}`);
    switch (key) {
      case 'teams':
        ds?.meta?.updateTeamsAndGroups(value.teams, value.teamGroups);
        break;
      case 'progress':
        ds?.progressStore?.replaceProgressData(value);
        ds?.progressStore?.saveToLocalStorage();
        break;
      case 'evidence':
        ds?.evidenceStore?.replaceEvidenceData(value);
        break;
    }
  }

  /** Reload, so that all load routines start from the new local state */
  reloadPage(): void {
    location.reload();
  }
}
