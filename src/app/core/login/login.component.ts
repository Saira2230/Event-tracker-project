import { CommonModule } from '@angular/common';
import { Component , OnInit} from '@angular/core';
import { ReactiveFormsModule , FormBuilder, FormGroup, Validators} from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';


@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnInit{
  loginForm!: FormGroup;
  loginError: string = '';

  constructor(
    private fb:FormBuilder ,
     private router: Router,
      private authService: AuthService 
    ){}
  ngOnInit(): void {
    this.loginForm= this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]

    });
  }
  onSubmit(): void{
     if (this.loginForm.invalid) {
      return;
    }

    // Extract form values
    const { email, password } = this.loginForm.value;

    // Call AuthService.login() method
    this.authService.login(email, password).subscribe((success) => {
      if (success) {
        const user = this.authService.getCurrentUser();
        const role = user?.role;

        // Navigate based on role
        if (role === 'admin') {
          this.router.navigate(['/admin-dashboard']);
        } else {
          this.router.navigate(['/user-dashboard']);
        }
      } else {
        // Show error message if login fails
        this.loginError = 'Invalid email or password. Please try again.';
      }
    });
  }
   get f() {
     return this.loginForm.controls;
  }
}

    

  

