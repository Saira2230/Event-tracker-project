import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DonutChartComponent } from '../../shared/charts/donut-chart/donut-chart.component';
import { LineChartComponent } from '../../shared/charts/line-chart/line-chart.component';
import { EventService } from '../../core/services/event.service';
import { EventModel } from '../../shared/models/event.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EventStateService } from '../../core/services/event-state.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-user-dashboard',
  imports: [DonutChartComponent, LineChartComponent, CommonModule, FormsModule],
  templateUrl: './user-dashboard.component.html',
  styleUrl: './user-dashboard.component.scss'
})
export class UserDashboardComponent implements OnInit {
  totalEventsData: { label: string; value: number }[] = [];
  eventsOverviewData: { label: string; value: number }[] = [];
  attendanceSummaryData: { month: string; attended: number; completed: number }[] = [];
  events: EventModel[] = [];
  filteredEvents: EventModel[] = [];
  noEvents = false;
  noAttendanceData = false;
  loading = true;
  filterActive = false;
  public currentUserId!: number; 
  statuses: string[] = ['Assigned', 'Pending', 'Registered', 'Attended', 'Completed'];

  constructor(
    private authService: AuthService,
    private router: Router,
    private eventService: EventService,
    private eventStateService: EventStateService
  ) {}

  ngOnInit(): void {
    this.currentUserId = Number(this.authService.getCurrentUserId());
    this.loading = true;
    // Trigger fetching all events from backend
    this.eventService.getEvents().subscribe();
    // Subscribe to the centralized event list BehaviorSubject to get real-time updates
    this.eventStateService.events$.subscribe(events => {
      this.events = events;
      this.filteredEvents = [...this.events];
      this.noEvents = this.events.length === 0;

      if (!this.noEvents) {
        // Chart 1: Distribution by event type
        const eventTypes = ['Webinar', 'Workshop', 'Meetup'];
        this.totalEventsData = eventTypes.map(type => ({
          label: type,
          value: this.events.filter(event => event.type === type).length
        }));

        // Chart 2: Overview by status - uses user-specific status for these events
        const statCounts: { [status: string]: number } = {};
        this.events.forEach(event => {
          const status = event.eventUserStatuses?.[this.currentUserId!.toString()];
          if (status) statCounts[status] = (statCounts[status] || 0) + 1;
        });
        this.eventsOverviewData = this.statuses.map(label => ({
          label,
          value: statCounts[label] || 0
        }));
      } else {
        this.totalEventsData = [];
        this.eventsOverviewData = [];
      }

      // Chart 3: Attendance summary line/stacked bar
      this.loadAttendanceSummary(this.currentUserId);
      this.loading = false;
    });
  }

  loadAttendanceSummary(userId: number | null) {
    if (!userId) {
      this.noAttendanceData = true;
      this.attendanceSummaryData = [];
      return;
    }
    this.attendanceSummaryData = this.eventService.buildAttendanceSummary(this.events, userId);
    this.noAttendanceData = this.attendanceSummaryData.length === 0;
  }

  viewEvent(eventId: string) {
    this.router.navigate(['/event', eventId]);
  }

  clearFilter() {
    this.filteredEvents = [...this.events];
    this.filterActive = false;
  }
//Called when clicking on a chart segment
  filterByTypeOrStatus(label: string) {
    this.filteredEvents = this.events.filter(event =>
      event.type === label ||
      event.eventUserStatuses?.[this.currentUserId!.toString()] === label
    );
    this.filterActive = true;
  }
//Used when clicking on attendance summary chart points.
  filterByMonth(selection: { month: string; status: string }) {
    if (!this.currentUserId) return;
    const { month, status } = selection;
    this.filteredEvents = this.events.filter(event => {
      const eventMonth = new Date(event.date).toLocaleString('default', { month: 'short' });
      if (eventMonth !== month) return false;
      return event.eventUserStatuses?.[this.currentUserId!.toString()] === status;
    });
    this.filterActive = true;
  }

  onStatusChange(event: EventModel, newStatus: string) {
    this.eventService.updateUserStatus(event.id, this.currentUserId!, newStatus).subscribe({
      next: () => this.loadAttendanceSummary(this.currentUserId),
      error: err => console.error('Failed to update event status:', err)
    });
  }

  registerForEvent(event: EventModel) {
    if (!this.currentUserId) return;
    this.eventService.registerUserForEvent(event.id, this.currentUserId).subscribe({
      next: () => {
        this.filteredEvents = [...this.filteredEvents];
        this.loadAttendanceSummary(this.currentUserId);
      },
      error: err => console.error('Failed to register:', err)
    });
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}






