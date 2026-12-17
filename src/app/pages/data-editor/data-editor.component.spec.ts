import { vi, type Mock } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { DataEditorComponent, BUTTON_REPLACE, EditorSection } from './data-editor.component';
import { LoaderService } from 'src/app/service/loader/data-loader.service';
import { MockLoaderService } from 'src/app/service/loader/mock-data-loader.service';
import { ModalMessageComponent } from 'src/app/component/modal-message/modal-message.component';
import { Data } from 'src/app/model/activity-store';

const MOCK_DATA = {
  'Build and Deployment': {
    'Deployment Process': {
      'Automated Deployment': { uuid: 'uuid-1', level: 1, name: 'Automated Deployment' },
    },
  },
};

describe('DataEditorComponent', () => {
  let fixture: ComponentFixture<DataEditorComponent>;
  let component: DataEditorComponent;
  let loader: MockLoaderService;
  let modal: { openDialog: Mock<(info: any) => any> };

  const section = (key: string): EditorSection => component.sections.find(s => s.key === key)!;

  /** Type into the textarea of the active tab, or set the text of a hidden tab */
  const typeYaml = (key: string, text: string): void => {
    const textarea: HTMLTextAreaElement | null = fixture.nativeElement.querySelector(
      `[data-testid="yaml-${key}"]`
    );
    if (textarea) {
      textarea.value = text;
      textarea.dispatchEvent(new Event('input'));
    } else {
      section(key).text.set(text);
    }
    component.validate(section(key));
    fixture.detectChanges();
  };

  const applyButton = (key: string): HTMLButtonElement =>
    fixture.nativeElement.querySelector(`[data-testid="apply-${key}"]`);

  beforeEach(async () => {
    loader = new MockLoaderService(MOCK_DATA as unknown as Data);
    modal = { openDialog: vi.fn<(info: any) => any>() };
    await TestBed.configureTestingModule({
      imports: [DataEditorComponent],
      providers: [
        { provide: LoaderService, useValue: loader },
        { provide: ModalMessageComponent, useValue: modal },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DataEditorComponent);
    component = fixture.componentInstance;
    vi.spyOn(component, 'reloadPage').mockImplementation(() => {});
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('shows the current teams as YAML', () => {
    expect(section('teams').text()).toContain('Team A');
  });

  it('disables Apply until the text is changed and valid', () => {
    expect(applyButton('teams').disabled).toBe(true);

    typeYaml('teams', 'teams: [a, ');
    expect(section('teams').status().errors[0]).toContain('YAML syntax');
    expect(applyButton('teams').disabled).toBe(true);

    typeYaml('teams', 'teams: [bcloud-baseline, bcloud-bot]\n');
    expect(applyButton('teams').disabled).toBe(false);
  });

  it('reverts to the stored text', () => {
    const original = section('teams').text();
    typeYaml('teams', 'teams: [x]\n');
    component.revert(section('teams'));
    expect(section('teams').text()).toBe(original);
  });

  it('replaces the stored teams after confirmation', () => {
    const ds = loader['dataStore']!;
    const update = vi.spyOn(ds.meta!, 'updateTeamsAndGroups').mockImplementation(() => {});
    modal.openDialog.mockReturnValue({ afterClosed: () => of(BUTTON_REPLACE) });

    typeYaml('teams', 'teams: [bcloud-baseline, bcloud-bot]\n');
    applyButton('teams').click();

    expect(update).toHaveBeenCalledWith(['bcloud-baseline', 'bcloud-bot'], {});
    expect(component.reloadPage).toHaveBeenCalled();
  });

  it('replaces the stored progress, without merging', () => {
    const store = loader['dataStore']!.progressStore!;
    const replace = vi.spyOn(store, 'replaceProgressData');
    vi.spyOn(store, 'saveToLocalStorage').mockImplementation(() => {});
    modal.openDialog.mockReturnValue({ afterClosed: () => of(BUTTON_REPLACE) });

    typeYaml('progress', "progress:\n  uuid-1:\n    'Team A':\n      'Started': 2026-12-15\n");
    component.apply(section('progress')); // the Progress tab is not rendered while inactive

    expect(replace).toHaveBeenCalledWith({
      'uuid-1': { 'Team A': { Started: new Date('2026-12-15T00:00:00Z') } },
    });
  });

  it('does nothing when the dialog is cancelled', () => {
    const update = vi.spyOn(loader['dataStore']!.meta!, 'updateTeamsAndGroups');
    modal.openDialog.mockReturnValue({ afterClosed: () => of('Cancel') });

    typeYaml('teams', 'teams: [x]\n');
    applyButton('teams').click();

    expect(update).not.toHaveBeenCalled();
    expect(component.reloadPage).not.toHaveBeenCalled();
  });
});
