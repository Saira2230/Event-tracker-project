import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { LoginComponent } from './core/login/login.component';
import { AdminDashboardComponent } from './features/admin-dashboard/admin-dashboard.component';
import { UserDashboardComponent } from './features/user-dashboard/user-dashboard.component';
import { authGuard } from './core/guards/auth.guard';
import { EventDetailsComponent } from './features/event-details/event-details.component';
import { EventManagementComponent } from './features/event-management/event-management.component';

export const routes: Routes = [
    {
        path: '', component: HomeComponent
    },
    {
        path: 'login', component: LoginComponent
    },
    {
        path:'admin-dashboard', component: AdminDashboardComponent, canActivate:[authGuard]
    },
    {
        path: 'user-dashboard', component: UserDashboardComponent,canActivate:[authGuard]
    },
    {
        path: 'event/:id' , component: EventDetailsComponent
    },
    {
        path: 'admin/events' , component: EventManagementComponent
    }
];
