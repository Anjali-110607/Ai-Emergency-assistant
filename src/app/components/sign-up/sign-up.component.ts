import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/services/auth.service';

@Component({
  selector: 'app-sign-up',
  templateUrl: './sign-up.component.html',
  styleUrls: ['./sign-up.component.css']
})
export class SignUpComponent {
  signUpForm: FormGroup;
  submitted = false;
  isLoading = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.signUpForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/)
      ]],
      confirmPassword: ['', Validators.required]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      form.get('confirmPassword')?.setErrors({ mismatch: true });
    } else {
      const confirm = form.get('confirmPassword');
      if (confirm?.hasError('mismatch')) {
        const errors = { ...confirm.errors };
        delete errors['mismatch'];
        confirm.setErrors(Object.keys(errors).length ? errors : null);
      }
    }
    return null;
  }

  get f() {
    return this.signUpForm.controls;
  }

  onSubmit() {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.signUpForm.invalid) {
      return;
    }

    this.isLoading = true;
    const { fullName, email, password } = this.signUpForm.value;

    this.authService.register(fullName, email, password).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.successMessage = response.message;
          setTimeout(() => {
            this.router.navigate(['/sign-in']);
          }, 1500);
        } else {
          this.errorMessage = response.message;
        }
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Something went wrong. Please try again.';
      }
    });
  }

  getPasswordErrors(): string[] {
    const errors: string[] = [];
    const control = this.signUpForm.get('password');
    if (control?.errors) {
      if (control.errors['required']) errors.push('Password is required.');
      if (control.errors['minlength']) errors.push('Password must be at least 8 characters.');
      if (control.errors['pattern']) errors.push('Password must contain uppercase, lowercase, number, and special character.');
    }
    return errors;
  }
}

