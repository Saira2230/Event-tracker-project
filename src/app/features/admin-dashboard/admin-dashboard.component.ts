import { Component, OnInit } from '@angular/core';
import { combineLatest } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { EventService } from '../../core/services/event.service';
import { User } from '../../shared/models/user';
import { EventModel } from '../../shared/models/event.model';
import { UserStat } from '../../shared/models/userStat';
import { DonutChartComponent } from '../../shared/charts/donut-chart/donut-chart.component';
import { BarChartComponent } from '../../shared/charts/bar-chart/bar-chart.component';
import { CommonModule } from '@angular/common';
import { EventStateService } from '../../core/services/event-state.service';

@Component({
  selector: 'app-admin-dashboard',
  imports: [DonutChartComponent, CommonModule, BarChartComponent],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss'
})
export class AdminDashboardComponent implements OnInit {
  users: User[] = [];
  events: EventModel[] = [];
  loading = true;
  userEventStats: UserStat[] = [];
  filteredUserEventStats: UserStat[] = [];
  eventStatusSummary: { label: string; value: number }[] = [];// For donut chart
  eventParticipationChartData: {
    event: string;
    registered: number;
    attended: number;
    completed: number;
  }[] = [];
  filterActive = false;
  currentFilter: string | null = null;// Stores current filter name/status

  constructor(
    private authService: AuthService,
    public router: Router,
    private eventStateService: EventStateService,
    private eventService: EventService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loading = true;
    this.eventService.getEvents().subscribe();
    // Use combineLatest to wait for both users and latest events from EventStateService
    combineLatest([this.userService.getUsers(), this.eventStateService.events$]).subscribe({
      next: ([users, events]) => {
        this.users = users;
        this.events = events;
        this.buildUserEventStats();//prepare data for charts and table
        this.buildCharts();
        this.buildEventParticipationChartData();
        this.filteredUserEventStats = [...this.userEventStats];
        this.loading = false;
      },
      error: err => {
        console.error('Failed to load users or events:', err);
        this.loading = false;
      }
    });
  }

  // Table: represents a unique user-event participation record 
  buildUserEventStats(): void {
    const userEventStats: UserStat[] = [];
    // Iterate over all events and their user statuses

    this.events.forEach(event => {
      
      Object.entries(event.eventUserStatuses || {}).forEach(([userId, status]) => {
        const user = this.users.find(u => String(u.id) === userId);
        if (!user) return;
        userEventStats.push({
          email: user.email,
          role: user.role,
          eventTypes: '', 
          eventTitle: event.title,
          eventType: event.type,
          eventId:event.id,
          status,
          eventDate: event.date
        });
      });
    });
    this.userEventStats = userEventStats;
    this.filteredUserEventStats = [...userEventStats];
  }
   buildCharts(): void {
  // Aggregate all user statuses across all events
  const statusCounts: { [status: string]: number } = {};

  this.events.forEach(event => {
    Object.values(event.eventUserStatuses || {}).forEach(status => {
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });
  });

  // Select which statuses to show in pie chart (adjust as needed)
  const statusesToShow = ['Registered', 'Attended', 'Completed'];

  this.eventStatusSummary = statusesToShow.map(status => ({
    label: status,
    value: statusCounts[status] ?? 0,
  }));

  // Optional: filter out statuses with zero count to avoid empty segments
  this.eventStatusSummary = this.eventStatusSummary.filter(item => item.value > 0);

  // Debug log to check data
  console.log('Event status summary data:', this.eventStatusSummary);
}


  // Bar chart: counts per event for exclusive status per user
  buildEventParticipationChartData(): void {
    this.eventParticipationChartData = this.events.map(ev => {
      let registered = 0, attended = 0, completed = 0;
      Object.values(ev.eventUserStatuses || {}).forEach(status => {
        if (status === 'Completed') completed++;
        else if (status === 'Attended') attended++;
        else if (status === 'Registered' || status === 'Pending' || status === 'Assigned') registered++;
      });
      return {
        event: ev.title,
        registered,
        attended,
        completed
      };
    });
  }

  filterByStatus(statusLabel: string): void {
    this.filteredUserEventStats = this.userEventStats.filter(stat =>
      stat.status?.toLowerCase() === statusLabel.toLowerCase()
    );
    this.filterActive = true;
    this.currentFilter = statusLabel;
  }

  filterByEvent(eventName: string): void {
    this.filteredUserEventStats = this.userEventStats.filter(stat => stat.eventTitle === eventName);
    this.filterActive = true;
    this.currentFilter = eventName;
  }

  clearFilter(): void {
    this.filteredUserEventStats = [...this.userEventStats];
    this.filterActive = false;
    this.currentFilter = null;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}





