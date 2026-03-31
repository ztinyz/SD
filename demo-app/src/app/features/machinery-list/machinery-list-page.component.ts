import { ChangeDetectionStrategy, Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatToolbar } from '@angular/material/toolbar';
import {
  MachineryFormDialogComponent,
  MachineryFormDialogData,
  MachineryFormDialogResult,
} from '../../components/machinery-form-dialog/machinery-form-dialog.component';
import { ConfirmDeleteMachineryDialogComponent } from '../../components/confirm-delete-machinery-dialog/confirm-delete-machinery-dialog.component';
import {
  QuickSingleFieldDialogComponent,
  QuickSingleFieldDialogData,
} from '../../components/quick-single-field-dialog/quick-single-field-dialog.component';
import {
  Machinery,
} from '../../models/machinery.model';
import { MachineryListStore } from './machinery-list.store';

@Component({
  selector: 'app-machinery-list-page',
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatDialogModule, MatToolbar],
  templateUrl: './machinery-list-page.component.html',
  styleUrl: './machinery-list-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MachineryListPageComponent {
  private readonly dialog = inject(MatDialog);
  private readonly store = inject(MachineryListStore);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly machinery = this.store.machinery;
  protected readonly errorMessage = this.store.errorMessage;
  protected readonly isLoading = this.store.isLoading;
  protected readonly displayedColumns = ['type', 'brand', 'model', 'output', 'actions'];

  constructor() {
    this.store.load();
  }

  protected openCreateDialog(): void {
    if (this.isLoading()) {
      return;
    }

    this.dialog
      .open<MachineryFormDialogComponent, MachineryFormDialogData, MachineryFormDialogResult>(
        MachineryFormDialogComponent,
        { data: { title: 'Create Machinery', submitLabel: 'Create' } },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (!result) return;
        this.store.create(result);
      });
  }

  /** PATCH brand only. */
  protected openQuickBrandDialog(machinery: Machinery): void {
    if (this.isLoading()) return;

    this.dialog
      .open<QuickSingleFieldDialogComponent, QuickSingleFieldDialogData, string | undefined>(
        QuickSingleFieldDialogComponent,
        {
          width: '420px',
          data: {
            title: 'Change brand (partial update)',
            label: 'Brand',
            initialValue: machinery.brand,
            minLength: 1,
            maxLength: 100,
          },
        },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result == null) return;
        if (result === machinery.brand) return;
        this.store.patch(machinery.id, { brand: result });
      });
  }

  protected openEditDialog(machinery: Machinery): void {
    if (this.isLoading()) {
      return;
    }

    this.dialog
      .open<MachineryFormDialogComponent, MachineryFormDialogData, MachineryFormDialogResult>(
        MachineryFormDialogComponent,
        { data: { title: 'Edit Machinery', submitLabel: 'Save', initialValue: machinery } },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (!result) return;
        this.store.update(machinery.id, result);
      });
  }

  protected openDeleteDialog(machinery: Machinery): void {
    if (this.isLoading()) {
      return;
    }

    this.dialog
      .open<ConfirmDeleteMachineryDialogComponent, { machinery: Machinery }, boolean>(
        ConfirmDeleteMachineryDialogComponent,
        { data: { machinery } },
      )
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((confirmed) => {
        if (!confirmed) return;
        this.store.remove(machinery.id);
      });
  }
}
