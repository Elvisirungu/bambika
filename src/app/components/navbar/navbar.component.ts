import { Component, computed, effect, inject, PLATFORM_ID, signal, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LucideAngularModule, Menu, X, Utensils, MessageSquare, Calendar } from 'lucide-angular';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fixed top-0 left-0 right-0 z-50 w-full'
  }
})
export class NavbarComponent {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  // Icons
  readonly Menu = Menu;
  readonly X = X;
  readonly Utensils = Utensils;
  readonly MessageSquare = MessageSquare;
  readonly Calendar = Calendar;

  // Restaurant config from environment
  readonly restaurantName = environment.restaurant.name;
  readonly whatsappNumber = environment.restaurant.whatsappNumber;

  // Signals for reactive state
  readonly isScrolled = signal(false);
  readonly isMobileMenuOpen = signal(false);

  // Computed classes based on scroll state
  readonly navbarClasses = computed(() =>
    `transition-all duration-300 ${
      this.isScrolled()
        ? 'bg-white/95 backdrop-blur-md shadow-soft border-b border-warm-gray/10'
        : 'bg-transparent'
    }`
  );

  readonly logoClasses = computed(() =>
    `font-display font-bold transition-colors duration-300 ${
      this.isScrolled() ? 'text-charcoal' : 'text-cream'
    }`
  );

  constructor() {
    // Listen for scroll events only in browser
    if (this.isBrowser) {
      effect(() => {
        const handleScroll = () => {
          this.isScrolled.set(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
          window.removeEventListener('scroll', handleScroll);
        };
      });
    }
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((open: boolean) => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  scrollToSection(sectionId: string): void {
    this.closeMobileMenu();
    if (this.isBrowser) {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  openWhatsApp(): void {
    const message = encodeURIComponent("Hello! I'd like to place an order from Bambika Restaurant.");
    const url = `https://wa.me/${this.whatsappNumber}?text=${message}`;
    if (this.isBrowser) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}