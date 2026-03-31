import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { CreateMeetingDto, Meeting, UpdateMeetingDto } from '../../models/meeting.model';
import { MeetingService } from '../../services/meeting.service';
import { parseApiErrorMessage } from '../../utils/parse-api-error';

@Injectable({ providedIn: 'root' })
export class MeetingListStore {
  private readonly meetingService = inject(MeetingService);
  private readonly pendingRequests = signal(0);

  readonly meetings = signal<Meeting[]>([]);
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
    this.meetingService
      .getAll()
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (data) => this.meetings.set(data),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  create(dto: CreateMeetingDto): void {
    this.errorMessage.set(null);
    this.beginRequest();
    this.meetingService
      .create(dto)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (created) => this.meetings.update((list) => [...list, created]),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  /** Partial update (PATCH) — e.g. meeting name only. */
  patch(id: string, partial: Partial<CreateMeetingDto>): void {
    const existing = this.meetings().find((m) => m.id === id);
    if (!existing) return;

    this.errorMessage.set(null);
    this.beginRequest();
    this.meetingService
      .patch(id, partial)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (updated) =>
          this.meetings.update((list) =>
            list.map((m) => (m.id === updated.id ? updated : m)),
          ),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  update(id: string, dto: UpdateMeetingDto): void {
    this.errorMessage.set(null);
    this.beginRequest();
    this.meetingService
      .update(id, dto)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (updated) =>
          this.meetings.update((list) =>
            list.map((m) => (m.id === updated.id ? updated : m)),
          ),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  remove(id: string): void {
    this.errorMessage.set(null);
    this.beginRequest();
    this.meetingService
      .delete(id)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: () => this.meetings.update((list) => list.filter((m) => m.id !== id)),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }
}
