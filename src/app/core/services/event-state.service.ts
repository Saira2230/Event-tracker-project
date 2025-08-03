import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { EventModel } from '../../shared/models/event.model';

@Injectable({
  providedIn: 'root'
})
export class EventStateService {
  private eventsSubject = new BehaviorSubject<EventModel[]>([]);//to hold latest event list
  events$: Observable<EventModel[]> = this.eventsSubject.asObservable(); //observable components subscribe to

  constructor() { }

  setEvents( events: EventModel[]){// Emit the new event list to subscribers
    this.eventsSubject.next(events);
  }
  addEvent(event: EventModel){
    const currentEvents = this.eventsSubject.value;
    this.eventsSubject.next([...currentEvents, event]);
  }// Emit updated array including new event
    updateEvent(updatedEvent: EventModel) {
     const currentEvents = this.eventsSubject.value.map(event =>event.id === updatedEvent.id ? updatedEvent : event);
     this.eventsSubject.next(currentEvents);
    }// Emit the new updated event list
    removeEvent(eventId: string) {
    const currentEvents = this.eventsSubject.value.filter(ev => ev.id !== eventId);
    this.eventsSubject.next(currentEvents);
  }// Emit the filtered event list
  }

