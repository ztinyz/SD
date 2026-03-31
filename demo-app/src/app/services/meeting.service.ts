import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateMeetingDto, Meeting } from '../models/meeting.model';

const API_URL = 'http://localhost:8080/meeting';

@Injectable({ providedIn: 'root' })
export class MeetingService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<Meeting[]> {
    return this.http.get<Meeting[]>(API_URL);
  }

  create(dto: CreateMeetingDto): Observable<Meeting> {
    return this.http.post<Meeting>(API_URL, dto);
  }

  update(id: string, dto: CreateMeetingDto): Observable<Meeting> {
    return this.http.put<Meeting>(`${API_URL}/${id}`, dto);
  }

  patch(id: string, dto: Partial<CreateMeetingDto>): Observable<Meeting> {
    return this.http.patch<Meeting>(`${API_URL}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${id}`);
  }
}
