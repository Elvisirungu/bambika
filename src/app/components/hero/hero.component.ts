import { Component, computed, effect, inject, PLATFORM_ID, signal, ChangeDetectionStrategy } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { LucideAngularModule, MapPin, Clock, Star, ChefHat, ArrowRight, Sparkles } from 'lucide-angular';
import { environment } from '../../../environments/environment';

interface FeaturedDish {
  name: string;
  description: string;
  price: string;
  image: string;
  tags: string[];
  rating: number;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'hero',
    class: 'relative min-h-screen flex items-center'
  }
})
export class HeroComponent {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  // Icons
  readonly MapPin = MapPin;
  readonly Clock = Clock;
  readonly Star = Star;
  readonly ChefHat = ChefHat;
  readonly ArrowRight = ArrowRight;
  readonly Sparkles = Sparkles;

  // Restaurant config
  readonly restaurant = environment.restaurant;

  // Signal for scroll-based parallax effect
  readonly scrollY = signal(0);

  // Featured dish data
  readonly featuredDish: FeaturedDish = {
    name: 'Nyama Choma Platter',
    description: 'Succulent grilled goat ribs, kachumbari, ugali & spicy chili sauce',
    price: 'KES 2,850',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=450&fit=crop',
    tags: ['Chef\'s Special', 'Serves 2-3', 'Gluten-Free Option'],
    rating: 4.9
  };

  // Computed styles for parallax
  readonly heroBackgroundStyle = computed(() => ({
    transform: `translateY(${this.scrollY() * 0.3}px)`,
    opacity: Math.max(0.4, 1 - this.scrollY() * 0.001)
  }));

  readonly contentOpacity = computed(() => Math.max(0, 1 - this.scrollY() * 0.003));

  constructor() {
    if (this.isBrowser) {
      // Scroll listener for parallax effect using effect for proper cleanup
      effect(() => {
        const handleScroll = () => {
          this.scrollY.set(window.scrollY);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
          window.removeEventListener('scroll', handleScroll);
        };
      });
    }
  }

  scrollToReservation(): void {
    if (this.isBrowser) {
      const element = document.getElementById('reservation');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  scrollToMenu(): void {
    if (this.isBrowser) {
      const element = document.getElementById('menu');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }

  openWhatsApp(): void {
    const message = encodeURIComponent("Hello! I'd like to place an order from Bambika Restaurant.");
    const url = `https://wa.me/${this.restaurant.whatsappNumber}?text=${message}`;
    if (this.isBrowser) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }
}