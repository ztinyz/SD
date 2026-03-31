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
import { CreateMeetingDto } from '../../models/meeting.model';

export interface MeetingFormDialogData {
  title: string;
  submitLabel?: string;
  initialValue?: MeetingFormInitialValue | null;
}

export interface MeetingFormInitialValue {
  name: string;
  startTime: string;
  endTime: string;
}

export type MeetingFormDialogResult = CreateMeetingDto | undefined;

/** Convert API time "HH:mm:ss" or "HH:mm" to value for <input type="time"> */
function toTimeInputValue(iso: string): string {
  if (!iso) return '';
  const parts = iso.split(':');
  if (parts.length >= 2) {
    return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
  }
  return iso;
}

@Component({
  selector: 'app-meeting-form-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './meeting-form-dialog.component.html',
  styleUrl: './meeting-form-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingFormDialogComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly dialogRef = inject(MatDialogRef<MeetingFormDialogComponent>);
  protected readonly data = inject<MeetingFormDialogData>(MAT_DIALOG_DATA);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(1)]],
    startTime: ['', [Validators.required]],
    endTime: ['', [Validators.required]],
  });

  ngOnInit(): void {
    if (this.data.initialValue) {
      const v = this.data.initialValue;
      this.form.patchValue({
        name: v.name,
        startTime: toTimeInputValue(v.startTime),
        endTime: toTimeInputValue(v.endTime),
      });
    }
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const dto: CreateMeetingDto = {
      name: raw.name,
      startTime: raw.startTime.length === 5 ? `${raw.startTime}:00` : raw.startTime,
      endTime: raw.endTime.length === 5 ? `${raw.endTime}:00` : raw.endTime,
    };
    this.dialogRef.close(dto);
  }

  protected cancel(): void {
    this.dialogRef.close(undefined);
  }
}
