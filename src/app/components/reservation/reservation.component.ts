import { Component, computed, signal, effect, inject, PLATFORM_ID, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { LucideAngularModule, Calendar, Clock, Users, Phone, Mail, CheckCircle, AlertCircle, Loader2, MessageSquare, Send } from 'lucide-angular';
import { environment } from '../../../environments/environment';
import { sanitizeInput, validateKenyanPhone } from '../../utils/sanitize.util';

@Component({
  selector: 'app-reservation',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule],
  templateUrl: './reservation.component.html',
  styleUrl: './reservation.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'reservation',
    class: 'py-20 lg:py-32 bg-cream'
  }
})
export class ReservationComponent {
  private fb = inject(FormBuilder);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  // Icons
  readonly Calendar = Calendar;
  readonly Clock = Clock;
  readonly Users = Users;
  readonly Phone = Phone;
  readonly Mail = Mail;
  readonly CheckCircle = CheckCircle;
  readonly AlertCircle = AlertCircle;
  readonly Loader2 = Loader2;
  readonly MessageSquare = MessageSquare;
  readonly Send = Send;

  // Restaurant config
  readonly restaurant = environment.restaurant;

  // Signals for reactive state
  readonly isSubmitting = signal(false);
  readonly submitStatus = signal<'idle' | 'success' | 'error'>('idle');
  readonly submitMessage = signal('');
  readonly confirmationData = signal<{
    guestName: string;
    phone: string;
    partySize: number;
    date: string;
    timeSlot: string;
    specialRequests: string;
    whatsappUrl: string;
  } | null>(null);
  readonly cooldownActive = signal(false);
  readonly cooldownSeconds = signal(30);

  // Party size options
  readonly partySizeOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

  // Custom validators (defined before form creation)
  private readonly sanitizeValidator = (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const sanitized = sanitizeInput(control.value);
    if (sanitized !== control.value) {
      return { sanitized: true };
    }
    return null;
  };

  private readonly phoneValidator = (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const sanitized = sanitizeInput(control.value);
    if (!validateKenyanPhone(sanitized)) {
      return { invalidPhone: true };
    }
    return null;
  };

  private readonly futureDateValidator = (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const selected = new Date(control.value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selected < today) {
      return { pastDate: true };
    }
    return null;
  };

  // Reservation form with exact field names from spec
  readonly reservationForm: FormGroup = this.fb.group({
    guestName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60), this.sanitizeValidator]],
    phone: ['', [Validators.required, this.phoneValidator]],
    partySize: ['', [Validators.required, Validators.min(1), Validators.max(20)]],
    date: ['', [Validators.required, this.futureDateValidator]],
    timeSlot: ['', Validators.required],
    specialRequests: ['', [Validators.maxLength(250), this.sanitizeValidator]],
    // Honeypot field - bots will fill this
    websiteUrl: ['']
  });

  // Time slots: 12:00 PM to 10:00 PM
  readonly timeSlots = [
    '12:00 PM', '12:30 PM',
    '01:00 PM', '01:30 PM',
    '02:00 PM', '02:30 PM',
    '03:00 PM', '03:30 PM',
    '04:00 PM', '04:30 PM',
    '05:00 PM', '05:30 PM',
    '06:00 PM', '06:30 PM',
    '07:00 PM', '07:30 PM',
    '08:00 PM', '08:30 PM',
    '09:00 PM', '09:30 PM',
    '10:00 PM'
  ];

  // Minimum date (today)
  readonly minDate = computed(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Maximum date (90 days ahead)
  readonly maxDate = computed(() => {
    const max = new Date();
    max.setDate(max.getDate() + 90);
    return max.toISOString().split('T')[0];
  });

  // Benefits for left column
  readonly benefits = [
    { icon: CheckCircle, title: 'Instant Confirmation', description: 'Real-time availability' },
    { icon: Users, title: 'Flexible Seating', description: 'Indoor & outdoor options' },
    { icon: Clock, title: 'Easy Changes', description: 'Modify up to 2 hrs before' },
    { icon: MessageSquare, title: 'WhatsApp Updates', description: 'Instant notifications' }
  ];

  constructor() {
    // Cooldown effect
    effect(() => {
      if (this.cooldownActive()) {
        const interval = setInterval(() => {
          this.cooldownSeconds.update((s: number) => {
            if (s <= 1) {
              clearInterval(interval);
              this.cooldownActive.set(false);
              this.cooldownSeconds.set(30);
              return 30;
            }
            return s - 1;
          });
        }, 1000);
      }
    });
  }

  // Form getters for template
  get guestName() { return this.reservationForm.get('guestName'); }
  get phone() { return this.reservationForm.get('phone'); }
  get partySize() { return this.reservationForm.get('partySize'); }
  get date() { return this.reservationForm.get('date'); }
  get timeSlot() { return this.reservationForm.get('timeSlot'); }
  get specialRequests() { return this.reservationForm.get('specialRequests'); }
  get websiteUrl() { return this.reservationForm.get('websiteUrl'); }

  // Check if field has error and is touched/dirty
  hasError(controlName: string, errorType?: string): boolean {
    const control = this.reservationForm.get(controlName);
    if (!control || (!control.touched && !control.dirty)) return false;
    if (errorType) {
      return control.hasError(errorType);
    }
    return control.invalid;
  }

  // Get error message
  getErrorMessage(controlName: string): string {
    const control = this.reservationForm.get(controlName);
    if (!control || !control.errors) return '';

    if (control.errors['required']) return `${this.getFieldLabel(controlName)} is required`;
    if (control.errors['minlength']) return `${this.getFieldLabel(controlName)} must be at least ${control.errors['minlength'].requiredLength} characters`;
    if (control.errors['maxlength']) return `${this.getFieldLabel(controlName)} must not exceed ${control.errors['maxlength'].requiredLength} characters`;
    if (control.errors['invalidPhone']) return 'Please enter a valid Kenyan phone number (e.g., +254 112 121 429 or 0112 121 429)';
    if (control.errors['pastDate']) return 'Please select a future date';
    if (control.errors['min']) return `Minimum ${this.getFieldLabel(controlName)} is ${control.errors['min'].min}`;
    if (control.errors['max']) return `Maximum ${this.getFieldLabel(controlName)} is ${control.errors['max'].max}`;
    if (control.errors['sanitized']) return 'Input contains invalid characters';

    return 'Invalid input';
  }

  private getFieldLabel(controlName: string): string {
    const labels: Record<string, string> = {
      guestName: 'Guest name',
      phone: 'Phone number',
      partySize: 'Party size',
      date: 'Date',
      timeSlot: 'Time',
      specialRequests: 'Special requests'
    };
    return labels[controlName] || controlName;
  }

  async onSubmit(): Promise<void> {
    // Check honeypot - if filled, silently reject (bot detection)
    if (this.websiteUrl?.value && this.websiteUrl.value.trim() !== '') {
      // Silently fail - don't show error, just don't submit
      return;
    }

    // Check cooldown
    if (this.cooldownActive()) {
      return;
    }

    // Mark all fields as touched
    this.reservationForm.markAllAsTouched();

    if (this.reservationForm.invalid) {
      return;
    }

    this.isSubmitting.set(true);
    this.submitStatus.set('idle');
    this.confirmationData.set(null);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // In production, send to backend API here
      const formData = this.reservationForm.value;

      // Generate WhatsApp confirmation URL
      const message = encodeURIComponent(
        `Reservation Confirmation:\n` +
        `Name: ${formData.guestName}\n` +
        `Phone: ${formData.phone}\n` +
        `Party Size: ${formData.partySize}\n` +
        `Date: ${formData.date}\n` +
        `Time: ${formData.timeSlot}\n` +
        `Requests: ${formData.specialRequests || 'None'}`
      );
      const whatsappUrl = `https://wa.me/${this.restaurant.whatsappNumber}?text=${message}`;

      // Store confirmation data for display
      this.confirmationData.set({
        guestName: formData.guestName,
        phone: formData.phone,
        partySize: formData.partySize,
        date: formData.date,
        timeSlot: formData.timeSlot,
        specialRequests: formData.specialRequests,
        whatsappUrl
      });

      this.submitStatus.set('success');
      this.submitMessage.set('Reservation confirmed!');

      // Reset form
      this.reservationForm.reset({
        partySize: '',
        specialRequests: '',
        websiteUrl: ''
      });

      // Start cooldown
      this.cooldownActive.set(true);

    } catch (error) {
      this.submitStatus.set('error');
      this.submitMessage.set('Something went wrong. Please try again or call us directly.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  openWhatsApp(): void {
    const message = encodeURIComponent("Hello! I'd like to make a reservation at Bambika Restaurant.");
    const url = `https://wa.me/${this.restaurant.whatsappNumber}?text=${message}`;
    if (this.isBrowser) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  callRestaurant(): void {
    if (this.isBrowser) {
      window.location.href = `tel:${this.restaurant.phone}`;
    }
  }

  // Format date for display
  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-KE', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  // Format time for display
  formatTime(timeStr: string): string {
    return timeStr;
  }

  startNewReservation(): void {
    this.submitStatus.set('idle');
    this.confirmationData.set(null);
  }

  openWhatsAppConfirmation(): void {
    const data = this.confirmationData();
    if (data && this.isBrowser) {
      window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer');
    }
  }
}