import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export interface QuickSingleFieldDialogData {
  title: string;
  label: string;
  initialValue: string;
  minLength: number;
  maxLength: number;
}

@Component({
  selector: 'app-quick-single-field-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  templateUrl: './quick-single-field-dialog.component.html',
  styleUrl: './quick-single-field-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickSingleFieldDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<QuickSingleFieldDialogComponent, string | undefined>);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);
  protected readonly data = inject<QuickSingleFieldDialogData>(MAT_DIALOG_DATA);

  protected readonly form = this.fb.nonNullable.group({
    value: [
      this.data.initialValue,
      [
        Validators.required,
        Validators.minLength(this.data.minLength),
        Validators.maxLength(this.data.maxLength),
      ],
    ],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.cdr.markForCheck();
      return;
    }
    this.dialogRef.close(this.form.controls.value.value.trim());
  }

  protected cancel(): void {
    this.dialogRef.close(undefined);
  }
}
