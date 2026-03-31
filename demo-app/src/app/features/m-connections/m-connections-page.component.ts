import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Meeting } from '../../models/meeting.model';
import { Person } from '../../models/person.model';
import { MeetingService } from '../../services/meeting.service';
import { PersonService } from '../../services/person.service';
import { parseApiErrorMessage } from '../../utils/parse-api-error';

@Component({
  selector: 'app-m-connections-page',
  imports: [
    ReactiveFormsModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatTableModule,
  ],
  templateUrl: './m-connections-page.component.html',
  styleUrl: './m-connections-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MConnectionsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly personService = inject(PersonService);
  private readonly meetingService = inject(MeetingService);

  protected readonly emailForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected readonly isLoading = signal(false);
  protected readonly isLinking = signal(false);
  protected readonly hasError = signal(false);
  protected readonly message = signal('');
  protected readonly person = signal<Person | null>(null);
  protected readonly allMeetings = signal<Meeting[]>([]);
  protected readonly selectedMeetingIds = signal<string[]>([]);
  protected readonly displayedColumns = ['selected', 'name', 'startTime', 'endTime'];
  protected readonly isManager = signal(false);

  ngOnInit(): void {
    this.loadMeetings();
  }

  protected searchByEmail(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }

    this.hasError.set(false);
    this.message.set('');
    this.isLoading.set(true);
    const email = this.emailForm.controls.email.value.trim();

    this.personService
      .getByEmail(email)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (person) => {
          this.person.set(person);
          this.isManager.set(person.type === 'MANAGER');
          this.selectedMeetingIds.set(person.managedMeetings?.map((m) => m.id) ?? []);
          this.hasError.set(false);
          this.message.set('');
        },
        error: (err) => {
          this.person.set(null);
          this.isManager.set(false);
          this.selectedMeetingIds.set([]);
          this.hasError.set(true);
          this.message.set(parseApiErrorMessage(err));
        },
      });
  }

  protected toggleMeeting(meetingId: string, checked: boolean): void {
    const selected = new Set(this.selectedMeetingIds());
    if (checked) {
      selected.add(meetingId);
    } else {
      selected.delete(meetingId);
    }
    this.selectedMeetingIds.set([...selected]);
  }

  protected isSelected(meetingId: string): boolean {
    return this.selectedMeetingIds().includes(meetingId);
  }

  protected linkSelectedMeetings(): void {
    const currentPerson = this.person();
    if (!currentPerson) {
      this.message.set('Search a person first.');
      return;
    }
    if (!this.isManager()) {
      this.hasError.set(true);
      this.message.set('Only MANAGER users can be linked to meetings. Workers are not allowed.');
      return;
    }

    this.hasError.set(false);
    this.message.set('');
    this.isLinking.set(true);

    this.personService
      .assignMeetings(currentPerson.id, this.selectedMeetingIds())
      .pipe(finalize(() => this.isLinking.set(false)))
      .subscribe({
        next: (updatedPerson) => {
          this.person.set(updatedPerson);
          this.isManager.set(updatedPerson.type === 'MANAGER');
          this.selectedMeetingIds.set(updatedPerson.managedMeetings?.map((m) => m.id) ?? []);
          this.hasError.set(false);
          this.message.set('Meeting connections updated successfully.');
        },
        error: (err) => {
          this.hasError.set(true);
          this.message.set(parseApiErrorMessage(err));
        },
      });
  }

  private loadMeetings(): void {
    this.meetingService.getAll().subscribe({
      next: (meetings) => this.allMeetings.set(meetings),
      error: (err) => {
        this.hasError.set(true);
        this.message.set(parseApiErrorMessage(err));
      },
    });
  }
}
