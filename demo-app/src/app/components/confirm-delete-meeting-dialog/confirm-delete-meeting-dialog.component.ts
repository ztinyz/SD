import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Meeting } from '../../models/meeting.model';

@Component({
  selector: 'app-confirm-delete-meeting-dialog',
  imports: [MatDialogModule, MatButtonModule],
  templateUrl: './confirm-delete-meeting-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDeleteMeetingDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ConfirmDeleteMeetingDialogComponent>);
  protected readonly data = inject<{ meeting: Meeting }>(MAT_DIALOG_DATA);

  protected confirm(): void {
    this.dialogRef.close(true);
  }

  protected cancel(): void {
    this.dialogRef.close(false);
  }
}
