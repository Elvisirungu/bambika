import { Component, computed, effect, inject, PLATFORM_ID, signal, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LucideAngularModule, Menu, X, Utensils, MessageSquare, Calendar, ShoppingBag } from 'lucide-angular';
import { environment } from '../../../environments/environment';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'sticky top-0 z-50 block w-full'
  }
})
export class NavbarComponent {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  readonly cartService = inject(CartService);

  // Icons
  readonly Menu = Menu;
  readonly X = X;
  readonly Utensils = Utensils;
  readonly MessageSquare = MessageSquare;
  readonly Calendar = Calendar;
  readonly ShoppingBag = ShoppingBag;

  // Restaurant config from environment
  readonly restaurantName = environment.restaurant.name;
  readonly whatsappNumber = environment.restaurant.whatsappNumber;

  // Signals for reactive state
  readonly isScrolled = signal(false);
  readonly isMobileMenuOpen = signal(false);

  // Computed classes based on scroll state
  readonly navbarClasses = computed(() =>
    `border-b border-stone-200 bg-white/95 backdrop-blur transition-shadow duration-300 ${
      this.isScrolled() ? 'shadow-md' : ''
    }`
  );

  readonly logoClasses = computed(() =>
    `font-display font-bold transition-colors duration-300 ${
      this.isScrolled() ? 'text-black' : 'text-black'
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

  openCart(): void {
    this.closeMobileMenu();
    this.cartService.openCart();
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