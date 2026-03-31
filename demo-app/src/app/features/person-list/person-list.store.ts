import { computed, inject, Injectable, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { CreatePersonDto, Person, PersonPatchDto, UpdatePersonDto } from '../../models/person.model';
import { PersonService } from '../../services/person.service';
import { parseApiErrorMessage } from '../../utils/parse-api-error';

@Injectable({ providedIn: 'root' })
export class PersonListStore {
  private readonly personService = inject(PersonService);
  private readonly pendingRequests = signal(0);

  readonly persons = signal<Person[]>([]);
  /** User-visible API / validation error text, or null when none. */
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
    this.personService
      .getAll()
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (data) => this.persons.set(data),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  create(dto: CreatePersonDto): void {
    this.errorMessage.set(null);
    this.beginRequest();
    this.personService
      .create(dto)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (created) => this.persons.update((list) => [...list, created]),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  patch(id: string, dto: PersonPatchDto): void {
    const existing = this.persons().find((p) => p.id === id);
    if (!existing) return;

    this.errorMessage.set(null);
    this.beginRequest();
    this.personService
      .patch(id, dto)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (updated) =>
          this.persons.update((list) =>
            list.map((person) => (person.id === updated.id ? updated : person)),
          ),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  update(id: string, dto: UpdatePersonDto): void {
    const existing = this.persons().find((p) => p.id === id);
    if (!existing) return;

    const payload: CreatePersonDto = { ...dto, password: existing.password };

    this.errorMessage.set(null);
    this.beginRequest();
    this.personService
      .update(id, payload)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: (updated) =>
          this.persons.update((list) =>
            list.map((person) => (person.id === updated.id ? updated : person)),
          ),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }

  remove(id: string): void {
    this.errorMessage.set(null);
    this.beginRequest();
    this.personService
      .delete(id)
      .pipe(finalize(() => this.endRequest()))
      .subscribe({
        next: () =>
          this.persons.update((list) => list.filter((person) => person.id !== id)),
        error: (err) => this.errorMessage.set(parseApiErrorMessage(err)),
      });
  }
}
