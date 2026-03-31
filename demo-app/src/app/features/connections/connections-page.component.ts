import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Machinery } from '../../models/machinery.model';
import { Person } from '../../models/person.model';
import { MachineryService } from '../../services/machinery.service';
import { PersonService } from '../../services/person.service';
import { parseApiErrorMessage } from '../../utils/parse-api-error';

@Component({
  selector: 'app-connections-page',
  imports: [
    ReactiveFormsModule,
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatTableModule,
  ],
  templateUrl: './connections-page.component.html',
  styleUrl: './connections-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConnectionsPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly personService = inject(PersonService);
  private readonly machineryService = inject(MachineryService);

  protected readonly emailForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected readonly isLoading = signal(false);
  protected readonly isLinking = signal(false);
  protected readonly hasError = signal(false);
  protected readonly message = signal('');
  protected readonly person = signal<Person | null>(null);
  protected readonly allMachinery = signal<Machinery[]>([]);
  protected readonly selectedMachineryIds = signal<string[]>([]);
  protected readonly displayedColumns = ['selected', 'type', 'brand', 'model', 'output'];
  protected readonly isWorker = signal(false);

  ngOnInit(): void {
    this.loadMachinery();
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
          this.isWorker.set(person.type === 'WORKER');
          this.selectedMachineryIds.set(person.supervisedMachinery?.map((m) => m.id) ?? []);
          this.hasError.set(false);
          this.message.set('');
        },
        error: (err) => {
          this.person.set(null);
          this.isWorker.set(false);
          this.selectedMachineryIds.set([]);
          this.hasError.set(true);
          this.message.set(parseApiErrorMessage(err));
        },
      });
  }

  protected toggleMachinery(machineryId: string, checked: boolean): void {
    const selected = new Set(this.selectedMachineryIds());
    if (checked) {
      selected.add(machineryId);
    } else {
      selected.delete(machineryId);
    }
    this.selectedMachineryIds.set([...selected]);
  }

  protected isSelected(machineryId: string): boolean {
    return this.selectedMachineryIds().includes(machineryId);
  }

  protected linkSelectedMachinery(): void {
    const currentPerson = this.person();
    if (!currentPerson) {
      this.message.set('Search a person first.');
      return;
    }
    if (!this.isWorker()) {
      this.hasError.set(true);
      this.message.set('Only WORKER users can be linked to machinery.');
      return;
    }

    this.hasError.set(false);
    this.message.set('');
    this.isLinking.set(true);

    this.personService
      .assignMachinery(currentPerson.id, this.selectedMachineryIds())
      .pipe(finalize(() => this.isLinking.set(false)))
      .subscribe({
        next: (updatedPerson) => {
          this.person.set(updatedPerson);
          this.isWorker.set(updatedPerson.type === 'WORKER');
          this.selectedMachineryIds.set(updatedPerson.supervisedMachinery?.map((m) => m.id) ?? []);
          this.hasError.set(false);
          this.message.set('Connections updated successfully.');
        },
        error: (err) => {
          this.hasError.set(true);
          this.message.set(parseApiErrorMessage(err));
        },
      });
  }

  private loadMachinery(): void {
    this.machineryService.getAll().subscribe({
      next: (machinery) => this.allMachinery.set(machinery),
      error: (err) => {
        this.hasError.set(true);
        this.message.set(parseApiErrorMessage(err));
      },
    });
  }
}
