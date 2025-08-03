import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { User } from '../../shared/models/user';

@Injectable({
  providedIn: 'root'
})

export class AuthService {
  private apiUrl = 'http://localhost:3000/users';

 // BehaviorSubjects hold and emit the current authentication state and user info:
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;//Exposed as an Observable for components to subscribe to

  // Separate subjects for logged-in and admin states (optional, you can derive from currentUser)
  private isLoggedInSubject: BehaviorSubject<boolean>;
  public isLoggedIn$: Observable<boolean>;

  private isAdminSubject: BehaviorSubject<boolean>;
  public isAdmin$: Observable<boolean>;

  constructor(private http: HttpClient) {
    // On service init, try to restore user and login state from localStorage for session persistence
    const userJson = localStorage.getItem('currentUser');
    let storedUser: User | null = null;
    try {
      storedUser = userJson ? JSON.parse(userJson) : null;
    } catch {
      storedUser = null; // fallback if JSON parsing fails.
    }

    this.currentUserSubject = new BehaviorSubject<User | null>(storedUser);
    this.currentUser$ = this.currentUserSubject.asObservable();

    // Initialize logged-in and admin states based on localStorage
    const loggedInFlag = localStorage.getItem('isLoggedIn') === 'true';
    this.isLoggedInSubject = new BehaviorSubject<boolean>(loggedInFlag);
    this.isLoggedIn$ = this.isLoggedInSubject.asObservable();

    const adminFlag = localStorage.getItem('isAdminUser') === 'true';
    this.isAdminSubject = new BehaviorSubject<boolean>(adminFlag);
    this.isAdmin$ = this.isAdminSubject.asObservable();
  }

  /**
   * Login method that checks backend for user credentials.
   * On success, updates BehaviorSubjects and localStorage.
   * Returns observable of boolean indicating login success.
   */
  login(email: string, password: string): Observable<boolean> {
    
    return this.http.get<User[]>(`${this.apiUrl}?email=${email}&password=${password}`).pipe(
      map(users => {
        if (users.length > 0) {
          const user = users[0];
// Update current user subject
          this.currentUserSubject.next(user);
          // Update login state and admin role 
          this.isLoggedInSubject.next(true);
          const isAdmin = user.role === 'admin';
          this.isAdminSubject.next(isAdmin);

          // Persist in localStorage for session persistence
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('isAdminUser', isAdmin.toString());

          return true;
        } else {
          return false;
        }
      }),
      catchError(err => {
        console.error('Login error', err);
        return of(false);
      })
    );
  }

  /**
   * Logout clears all subjects and local storage.
   * All subscribers receive immediate updates.
   */
  logout(): void {
    this.currentUserSubject.next(null);
    this.isLoggedInSubject.next(false);
    this.isAdminSubject.next(false);

    localStorage.removeItem('currentUser');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('isAdminUser');
  }

  // Synchronous getters for current snapshot values
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
 // Get current user ID or null if no user
  getCurrentUserId(): string | null {
    return this.currentUserSubject.value ? this.currentUserSubject.value.id : null;
  }

  isLoggedIn(): boolean {
    return this.isLoggedInSubject.value;
  }

  isAdmin(): boolean {
    return this.isAdminSubject.value;
  }
}


