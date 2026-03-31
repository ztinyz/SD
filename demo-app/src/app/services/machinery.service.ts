import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CreateMachineryDto, Machinery } from '../models/machinery.model';

const API_URL = 'http://localhost:8080/machinery';

@Injectable({ providedIn: 'root' })
export class MachineryService {
  private readonly http = inject(HttpClient);

  getAll(): Observable<Machinery[]> {
    return this.http.get<Machinery[]>(API_URL);
  }

  create(dto: CreateMachineryDto): Observable<Machinery> {
    return this.http.post<Machinery>(API_URL, dto);
  }

  update(id: string, dto: CreateMachineryDto): Observable<Machinery> {
    return this.http.put<Machinery>(`${API_URL}/${id}`, dto);
  }

  patch(id: string, dto: Partial<CreateMachineryDto>): Observable<Machinery> {
    return this.http.patch<Machinery>(`${API_URL}/${id}`, dto);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${id}`);
  }
}
