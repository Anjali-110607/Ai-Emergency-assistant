import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { User, AuthResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject: BehaviorSubject<User | null>;
  public currentUser$: Observable<User | null>;

  private readonly USERS_KEY = 'ai_emergency_users';
  private readonly CURRENT_USER_KEY = 'ai_emergency_current_user';

  constructor() {
    this.currentUserSubject = new BehaviorSubject<User | null>(this.getStoredUser());
    this.currentUser$ = this.currentUserSubject.asObservable();
  }

  private getStoredUser(): User | null {
    const stored = localStorage.getItem(this.CURRENT_USER_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return null;
      }
    }
    return null;
  }

  private getUsers(): User[] {
    const stored = localStorage.getItem(this.USERS_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch {
        return [];
      }
    }
    return [];
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
  }

  register(fullName: string, email: string, password: string): Observable<AuthResponse> {
    const users = this.getUsers();
    const existingUser = users.find(u => u.email === email);

    if (existingUser) {
      return of({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    const newUser: User = {
      id: Date.now().toString(),
      fullName,
      email,
      password
    };

    users.push(newUser);
    this.saveUsers(users);

    return of({
      success: true,
      message: 'Registration successful! Please sign in.'
    });
  }

  login(email: string, password: string): Observable<AuthResponse> {
    const users = this.getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      return of({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const loggedInUser: User = {
      id: user.id,
      fullName: user.fullName,
      email: user.email
    };

    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(loggedInUser));
    this.currentUserSubject.next(loggedInUser);

    return of({
      success: true,
      message: 'Login successful!',
      user: loggedInUser
    });
  }

  logout(): void {
    localStorage.removeItem(this.CURRENT_USER_KEY);
    this.currentUserSubject.next(null);
  }

  isLoggedIn(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }
}

