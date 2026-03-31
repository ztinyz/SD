import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { CreateMachineryDto } from '../../models/machinery.model';

export interface MachineryFormDialogData {
  title: string;
  submitLabel?: string;
  initialValue?: MachineryFormInitialValue | null;
}

export interface MachineryFormInitialValue {
  type: string;
  brand: string;
  model: string;
  output: number;
}

export type MachineryFormDialogResult = CreateMachineryDto | undefined;

@Component({
  selector: 'app-machinery-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './machinery-form-dialog.component.html',
  styleUrl: './machinery-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MachineryFormDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<MachineryFormDialogComponent>);
  protected readonly data = inject<MachineryFormDialogData>(MAT_DIALOG_DATA);

  protected readonly form = this.fb.nonNullable.group({
    type: ['', [Validators.required, Validators.minLength(2)]],
    brand: ['', [Validators.required, Validators.minLength(2)]],
    model: ['', [Validators.required, Validators.minLength(1)]],
    output: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    if (this.data.initialValue) {
      this.form.patchValue(this.data.initialValue);
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.getRawValue());
  }

  protected cancel(): void {
    this.dialogRef.close(undefined);
  }
}
