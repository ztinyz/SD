import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatToolbar } from '@angular/material/toolbar';
import { ConfirmDeleteMeetingDialogComponent } from '../../components/confirm-delete-meeting-dialog/confirm-delete-meeting-dialog.component';
import {
  QuickSingleFieldDialogComponent,
  QuickSingleFieldDialogData,
} from '../../components/quick-single-field-dialog/quick-single-field-dialog.component';
import {
  MeetingFormDialogComponent,
  MeetingFormDialogData,
  MeetingFormDialogResult,
} from '../../components/meeting-form-dialog/meeting-form-dialog.component';
import { Meeting } from '../../models/meeting.model';
import { MeetingListStore } from './meeting-list.store';

@Component({
  selector: 'app-meeting-list-page',
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatDialogModule, MatToolbar],
  templateUrl: './meeting-list-page.component.html',
  styleUrl: './meeting-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeetingListPageComponent {
  private readonly dialog = inject(MatDialog);
  private readonly store = inject(MeetingListStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly meetings = this.store.meetings;
  protected readonly errorMessage = this.store.errorMessage;
  protected readonly isLoading = this.store.isLoading;
  protected readonly displayedColumns = ['name', 'startTime', 'endTime', 'actions'];

  constructor() {
    this.store.load();
  }

  protected openCreateDialog(): void {
    if (this.isLoading()) return;

    this.dialog
      .open<MeetingFormDialogComponent, MeetingFormDialogData, MeetingFormDialogResult>(
        MeetingFormDialogComponent,
        { data: { title: 'Create Meeting', submitLabel: 'Create' } },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (!result) return;
        this.store.create(result);
      });
  }

  /** PATCH meeting name only. */
  protected openQuickRenameDialog(meeting: Meeting): void {
    if (this.isLoading()) return;

    this.dialog
      .open<QuickSingleFieldDialogComponent, QuickSingleFieldDialogData, string | undefined>(
        QuickSingleFieldDialogComponent,
        {
          width: '420px',
          data: {
            title: 'Rename meeting (partial update)',
            label: 'Name',
            initialValue: meeting.name,
            minLength: 1,
            maxLength: 200,
          },
        },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result == null) return;
        if (result === meeting.name) return;
        this.store.patch(meeting.id, { name: result });
      });
  }

  protected openEditDialog(meeting: Meeting): void {
    if (this.isLoading()) return;

    this.dialog
      .open<MeetingFormDialogComponent, MeetingFormDialogData, MeetingFormDialogResult>(
        MeetingFormDialogComponent,
        {
          data: {
            title: 'Edit Meeting',
            submitLabel: 'Save',
            initialValue: {
              name: meeting.name,
              startTime: meeting.startTime,
              endTime: meeting.endTime,
            },
          },
        },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (!result) return;
        this.store.update(meeting.id, result);
      });
  }

  protected openDeleteDialog(meeting: Meeting): void {
    if (this.isLoading()) return;

    this.dialog
      .open<ConfirmDeleteMeetingDialogComponent, { meeting: Meeting }, boolean>(
        ConfirmDeleteMeetingDialogComponent,
        { data: { meeting } },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (!confirmed) return;
        this.store.remove(meeting.id);
      });
  }
}
