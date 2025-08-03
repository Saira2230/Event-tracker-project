
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { tap } from 'rxjs/operators';
import { EventModel } from '../../shared/models/event.model';
import { EventStateService } from './event-state.service';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private apiUrl = 'http://localhost:3000/events';

  constructor(
    private http: HttpClient,
    private eventStateService: EventStateService
  ) {}

  // Get all events and update shared event state
  getEvents(): Observable<EventModel[]> {
    return this.http.get<EventModel[]>(this.apiUrl).pipe(
      tap(events => this.eventStateService.setEvents(events))
    );
  }

  // Register user for an event (sets status to "Registered")
  registerUserForEvent(eventId: string, userId: number): Observable<EventModel> {
    return this.updateUserStatus(eventId, userId, 'Registered');
  }

  // Generic: update a user's status on an event
  updateUserStatus(eventId: string, userId: number, status: string): Observable<EventModel> {
    return this.http.get<EventModel>(`${this.apiUrl}/${eventId}`).pipe(
      switchMap(event => {
        const userStatuses = { ...(event.eventUserStatuses || {}) };
        userStatuses[userId.toString()] = status;
        return this.http.patch<EventModel>(`${this.apiUrl}/${eventId}`, {
          eventUserStatuses: userStatuses
        }).pipe(
          tap(updatedEvent => this.eventStateService.updateEvent(updatedEvent))
        );
      })
    );
  }

  // Compute attendance summary for a user (for line chart)
  buildAttendanceSummary(events: EventModel[], userId: number) {
    const summary = new Map<string, { attended: number; completed: number }>();

    events.forEach(ev => {
      const status = ev.eventUserStatuses?.[userId.toString()];
      if (status === 'Attended' || status === 'Completed') {
        const month = new Date(ev.date).toLocaleString('default', { month: 'short' });
        if (!summary.has(month)) summary.set(month, { attended: 0, completed: 0 });
        const counts = summary.get(month)!;
        if (status === 'Attended') counts.attended++;
        if (status === 'Completed') counts.completed++;
      }
    });

    return Array.from(summary.entries()).map(([month, counts]) => ({
      month,
      attended: counts.attended,
      completed: counts.completed
    })).sort((a, b) => this.monthToNumber(a.month) - this.monthToNumber(b.month));
  }
 //Helper to convert 3-letter month abbreviation to a numeric index (Jan=0,...).
   //Used to sort attendance summary chronologically.
  private monthToNumber(month: string): number {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return months.indexOf(month);
  }

  // Standard CRUD operations below
  getEventById(eventId: number | string): Observable<EventModel> {
    return this.http.get<EventModel>(`${this.apiUrl}/${eventId}`);
  }

  createEvent(event: EventModel): Observable<EventModel> {
    return this.http.post<EventModel>(this.apiUrl, event).pipe(
      tap(createdEvent => this.eventStateService.addEvent(createdEvent))
    );
  }

  updateEvent(eventId: number, event: EventModel): Observable<EventModel> {
    return this.http.put<EventModel>(`${this.apiUrl}/${eventId}`, event).pipe(
      tap(updatedEvent => this.eventStateService.updateEvent(updatedEvent))
    );
  }

  patchEvent(eventId: number, changes: Partial<EventModel>): Observable<EventModel> {
    return this.http.patch<EventModel>(`${this.apiUrl}/${eventId}`, changes).pipe(
      tap(updatedEvent => this.eventStateService.updateEvent(updatedEvent))
    );
  }

  deleteEvent(eventId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${eventId}`).pipe(
      tap(() => this.eventStateService.removeEvent(eventId))
    );
  }
  //  to update event's overall status property
updateEventStatus(eventId: number | string, status: string): Observable<EventModel> {
  return this.http.patch<EventModel>(`${this.apiUrl}/${eventId}`, { status }).pipe(
    tap(updatedEvent => this.eventStateService.updateEvent(updatedEvent))
  );
}

}


