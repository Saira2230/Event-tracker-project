// import { Component , OnInit} from '@angular/core';
// import { ActivatedRoute, Router } from '@angular/router';
// import { EventService } from '../../core/services/event.service';
// import { EventModel } from '../../shared/models/event.model';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';
// import { AuthService } from '../../core/auth/auth.service';

// @Component({
//   selector: 'app-event-details',
//   imports: [CommonModule, FormsModule],
//   templateUrl: './event-details.component.html',
//   styleUrl: './event-details.component.scss'
// })
// export class EventDetailsComponent implements OnInit{

//   eventId!: number;  // event id from route
//   event?: EventModel;  // fetched event details
//   loading: boolean = false;
//   error: string = '';
//   statuses: string[] = ['Assigned', 'Pending', 'Registered', 'Attended', 'Completed'];
//   saving = false;
//   successMsg = '';
//   errorMsg = '';

//   constructor(private route: ActivatedRoute, private eventService: EventService, private router: Router, private authService: AuthService ) {}
// ngOnInit(): void {
//   this.loading = true;
//   this.eventId = Number(this.route.snapshot.paramMap.get('id'));

//   if (this.eventId ){
//     this.eventService.getEventById(this.eventId).subscribe({
//       next: (events) => {
//         // Assuming getEventsByUser returns an array of events
//         this.event = events ;
//         this.loading = false;
        
//       },
//       error: (err) => {
//         this.error = 'Failed to load Event details';
//         this.loading = false;
//       }
//     });
//   } else {
//     this.error = 'Invalid event ID';
//     this.loading = false;
//   }
// }

// saveStatus(){
//   if (!this.event) return;
//   this.saving = true;
//   this.successMsg = '';
//   this.errorMsg ='';

//   this.eventService.updateEventStatus(this.event.id, this.event.status).subscribe({
//     next: () =>{
//       this.successMsg = 'Event Status updated succesfully!';
//       this.saving = false;
//     } ,
//     error: (err) => {
//       this.errorMsg = 'Failed to update event status.';
//       this.saving =false;
//        console.error('Status update error:', err);
//     }
//    });
// }
// backToDashboard(){
//   this.router.navigate(['/user-dashboard']);
// }


// }
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from '../../core/services/event.service';
import { AuthService } from '../../core/auth/auth.service';
import { EventModel } from '../../shared/models/event.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-event-details',
  imports: [CommonModule, FormsModule],
  templateUrl: './event-details.component.html',
  styleUrl: './event-details.component.scss',
})
export class EventDetailsComponent implements OnInit {

  eventId!: number;
  event?: EventModel;
  loading = false;
  error = '';

  statuses = ['Assigned', 'Pending', 'Registered', 'Attended', 'Completed'];
  selectedStatus: string = '';

  saving = false;
  successMsg = '';
  errorMsg = '';

  constructor(
    private route: ActivatedRoute,
    private eventService: EventService,
    private router: Router,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.eventId = Number(this.route.snapshot.paramMap.get('id'));

    if (this.eventId) {
      this.eventService.getEventById(this.eventId).subscribe({
        next: (event) => {
          this.event = event;
          this.loading = false;

          // Initialize selectedStatus based on current user's status in eventUserStatuses
          const userId = this.authService.getCurrentUserId();
          if (userId && event.eventUserStatuses) {
            this.selectedStatus = event.eventUserStatuses[userId] || '';
          }
        },
        error: (err) => {
          this.error = 'Failed to load Event details';
          this.loading = false;
          console.error(err);
        },
      });
    } else {
      this.error = 'Invalid event ID';
      this.loading = false;
    }
  }

  saveStatus(): void {
    if (!this.event) return;

    const userId = this.authService.getCurrentUserId();
    if (!userId) {
      this.errorMsg = 'User not logged in.';
      return;
    }
    if (!this.selectedStatus) {
      this.errorMsg = 'Please select a status before saving.';
      return;
    }

    this.saving = true;
    this.successMsg = '';
    this.errorMsg = '';

    this.eventService
      .updateUserStatus(this.event.id, Number(userId), this.selectedStatus)
      .subscribe({
        next: (updatedEvent) => {
          this.event = updatedEvent;
          this.successMsg = 'Your status updated successfully!';
          this.saving = false;
        },
        error: (err) => {
          this.errorMsg = 'Failed to update status.';
          this.saving = false;
          console.error(err);
        },
      });
  }

  backToDashboard(): void {
    this.router.navigate(['/user-dashboard']);
  }
}
