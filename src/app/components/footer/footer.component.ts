import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule, MapPin, Clock, Phone, Mail, Instagram, Facebook, Twitter, ChevronUp, Utensils } from 'lucide-angular';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'bg-charcoal text-cream'
  }
})
export class FooterComponent {
  // Icons
  readonly MapPin = MapPin;
  readonly Clock = Clock;
  readonly Phone = Phone;
  readonly Mail = Mail;
  readonly Instagram = Instagram;
  readonly Facebook = Facebook;
  readonly Twitter = Twitter;
  readonly ChevronUp = ChevronUp;
  readonly Utensils = Utensils;

  // Restaurant config
  readonly restaurant = environment.restaurant;

  // Current year for copyright
  readonly currentYear = new Date().getFullYear();

  // Scroll to top
  scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  openGoogleMaps(): void {
    const url = this.restaurant.googleMapsUrl;
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  openSocial(platform: 'instagram' | 'facebook' | 'twitter'): void {
    const url = this.restaurant.social[platform];
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  openWhatsApp(): void {
    const message = encodeURIComponent("Hello! I'd like to place an order from Bambika Restaurant.");
    const url = `https://wa.me/${this.restaurant.whatsappNumber}?text=${message}`;
    if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  openEmail(): void {
    if (typeof window !== 'undefined') {
      window.location.href = `mailto:${this.restaurant.email}`;
    }
  }

  openPhone(): void {
    if (typeof window !== 'undefined') {
      window.location.href = `tel:${this.restaurant.phone}`;
    }
  }

  onNewsletterSubmit(event: Event): void {
    event.preventDefault();
    // In production, send to backend API
    const form = event.target as HTMLFormElement;
    const emailInput = form.querySelector('input[type="email"]') as HTMLInputElement;
    if (emailInput?.value) {
      console.log('Newsletter signup:', emailInput.value);
      emailInput.value = '';
      // Show success message (could use a toast service)
      alert('Thanks for subscribing!');
    }
  }
}