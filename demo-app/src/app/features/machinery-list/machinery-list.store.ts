import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { CreateMachineryDto, Machinery, UpdateMachineryDto } from '../../models/machinery.model';
import { MachineryService } from '../../services/machinery.service';
import { parseApiErrorMessage } from '../../utils/parse-api-error';

@Injectable({ providedIn: 'root' })
export class MachineryListStore {
  private readonly machineryService = inject(MachineryService);
  private readonly pendingRequests = signal(0);

  readonly machinery = signal<Machinery[]>([]);
  readonly errorMessage = signal<string | null>(null);
  readonly isLoading = computed(() => this.pendingRequests() > 0);

  private beginRequest(): void {
    this.pendingRequests.update((count) => count + 1);
  }

  private endRequest(): void {
    this.pendingRequests.update((count) => Math.max(0, count - 1));
  }

  load(): void {
    this.errorMessage.set(null);
    this.beginRequest();
    this.machineryService
      .getAll()
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (data) => this.machinery.set(data),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  create(dto: CreateMachineryDto): void {
    this.errorMessage.set(null);
    this.beginRequest();
    this.machineryService
      .create(dto)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (created) => this.machinery.update((list) => [...list, created]),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  /** Partial update (PATCH) — e.g. brand only. */
  patch(id: string, partial: Partial<CreateMachineryDto>): void {
    const existing = this.machinery().find((item) => item.id === id);
    if (!existing) return;

    this.errorMessage.set(null);
    this.beginRequest();
    this.machineryService
      .patch(id, partial)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (updated) =>
          this.machinery.update((list) =>
            list.map((machinery) => (machinery.id === updated.id ? updated : machinery)),
          ),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  update(id: string, dto: UpdateMachineryDto): void {
    const existing = this.machinery().find((item) => item.id === id);
    if (!existing) return;

    this.errorMessage.set(null);
    this.beginRequest();
    this.machineryService
      .update(id, dto)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (updated) =>
          this.machinery.update((list) =>
            list.map((machinery) => (machinery.id === updated.id ? updated : machinery)),
          ),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  remove(id: string): void {
    this.errorMessage.set(null);
    this.beginRequest();
    this.machineryService
      .delete(id)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: () =>
          this.machinery.update((list) => list.filter((machinery) => machinery.id !== id)),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }
}
