import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Machinery } from '../../models/machinery.model';

@Component({
  selector: 'app-confirm-delete-machinery-dialog',
  imports: [MatDialogModule, MatButtonModule],
  templateUrl: './confirm-delete-machinery-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDeleteMachineryDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<ConfirmDeleteMachineryDialogComponent>);
  protected readonly data = inject<{ machinery: Machinery }>(MAT_DIALOG_DATA);

  protected confirm(): void {
    this.dialogRef.close(true);
  }

  protected cancel(): void {
    this.dialogRef.close(false);
  }
}
