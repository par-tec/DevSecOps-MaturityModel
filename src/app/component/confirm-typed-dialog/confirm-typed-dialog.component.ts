import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export const CONFIRM_DELETE = 'Delete';
export const CONFIRM_CANCEL = 'Cancel';

export interface ConfirmTypedDialogData {
  title: string;
  /** Plain-text lines describing what will be removed */
  items: string[];
  /** The word the user must type to enable the confirm button */
  confirmWord: string;
  /** Optional action offered before deleting, e.g. downloading a backup */
  onBackup?: () => void;
}

/**
 * Confirmation dialog for destructive actions: the confirm button stays
 * disabled until the user types `confirmWord` exactly.
 */
@Component({
  selector: 'app-confirm-typed-dialog',
  templateUrl: './confirm-typed-dialog.component.html',
  styleUrls: ['./confirm-typed-dialog.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
})
export class ConfirmTypedDialogComponent {
  dialogRef = inject<MatDialogRef<ConfirmTypedDialogComponent, string>>(MatDialogRef);
  data = inject<ConfirmTypedDialogData>(MAT_DIALOG_DATA);

  readonly typed = signal<string>('');
  readonly isConfirmed = computed(() => this.typed() === this.data.confirmWord);

  onInput(event: Event): void {
    this.typed.set((event.target as HTMLInputElement).value);
  }

  backup(): void {
    this.data.onBackup?.();
  }

  cancel(): void {
    this.dialogRef.close(CONFIRM_CANCEL);
  }

  confirm(): void {
    if (this.isConfirmed()) {
      this.dialogRef.close(CONFIRM_DELETE);
    }
  }
}
