import { CommonModule } from '@angular/common';
import { Component, OnInit} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EventService } from '../../core/services/event.service';
import { EventModel } from '../../shared/models/event.model';
import { EventStateService } from '../../core/services/event-state.service';
import { RouterModule } from '@angular/router';


@Component({
  selector: 'app-event-management',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './event-management.component.html',
  styleUrl: './event-management.component.scss'
})
export class EventManagementComponent implements OnInit {
  events: EventModel[]= [];
  showAddEventForm = false;
  eventFormModel: any = {}; // {id, name, date, location, description}

  constructor(private eventService: EventService, private eventStateService: EventStateService) {}

  ngOnInit() {
    // Subscribe to events$ BehaviorSubject to get live updates of event list as it changes
    this.eventStateService.events$.subscribe(events =>{
      this.events = events;
    });
    this.eventService.getEvents().subscribe();
  }

  

  onSubmit() {
    if (this.eventFormModel.id) {
      // Edit
      this.eventService.updateEvent(this.eventFormModel.id, this.eventFormModel).subscribe(() => {
       
        this.resetForm();
      });
    } else {
      // Create new event
      this.eventService.createEvent(this.eventFormModel).subscribe(() => {
        
        this.resetForm();
      });
    }
  }

  editEvent(ev: EventModel) {
    this.showAddEventForm = true;
    this.eventFormModel = { ...ev }; // Shallow copy for the edit form
  }

  deleteEvent(id: string) {
    if (confirm('Are you sure you want to delete this event?')) {
      this.eventService.deleteEvent(id).subscribe(() => {});
    }
  }

  resetForm() {
    this.showAddEventForm = false;
    this.eventFormModel = {};
  }

  viewEvent(ev: EventModel) {
    alert(`
      Name: ${ev.title}
      Date: ${new Date(ev.date).toLocaleString()}
      Location: ${ev.location}
      Description: ${ev.description}
    `);
    
  }

}
