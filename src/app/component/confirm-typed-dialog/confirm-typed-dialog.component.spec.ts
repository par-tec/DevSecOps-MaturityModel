import { vi, type Mock } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import {
  CONFIRM_CANCEL,
  CONFIRM_DELETE,
  ConfirmTypedDialogComponent,
  ConfirmTypedDialogData,
} from './confirm-typed-dialog.component';

describe('ConfirmTypedDialogComponent', () => {
  let fixture: ComponentFixture<ConfirmTypedDialogComponent>;
  let component: ConfirmTypedDialogComponent;
  let dialogRef: { close: Mock<(result?: string) => void> };
  let onBackup: Mock<() => void>;

  const query = (id: string): HTMLElement =>
    fixture.nativeElement.querySelector(`[data-testid="${id}"]`);

  const type = (text: string): void => {
    const input = query('confirm-input') as HTMLInputElement;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  beforeEach(async () => {
    dialogRef = { close: vi.fn<(result?: string) => void>() };
    onBackup = vi.fn<() => void>();
    const data: ConfirmTypedDialogData = {
      title: 'Delete all local data',
      items: ['Team progress'],
      confirmWord: 'DELETE',
      onBackup,
    };
    await TestBed.configureTestingModule({
      imports: [ConfirmTypedDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: dialogRef },
        { provide: MAT_DIALOG_DATA, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmTypedDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('keeps Delete disabled until the confirmation word is typed exactly', () => {
    const button = query('confirm-button') as HTMLButtonElement;
    expect(button.disabled).toBe(true);

    type('delete');
    expect(button.disabled).toBe(true);

    type('DELETE');
    expect(button.disabled).toBe(false);

    button.click();
    expect(dialogRef.close).toHaveBeenCalledWith(CONFIRM_DELETE);
  });

  it('does not close with Delete when the word is wrong', () => {
    type('DELET');
    component.confirm();
    expect(dialogRef.close).not.toHaveBeenCalled();
  });

  it('cancels', () => {
    query('cancel-button').click();
    expect(dialogRef.close).toHaveBeenCalledWith(CONFIRM_CANCEL);
  });

  it('offers a backup before deleting', () => {
    query('backup-button').click();
    expect(onBackup).toHaveBeenCalledTimes(1);
    expect(dialogRef.close).not.toHaveBeenCalled();
  });
});
