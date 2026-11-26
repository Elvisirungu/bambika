import { Component, computed, signal, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule, Star, MessageSquare, Users, Music, Leaf, Building2, ChevronLeft, ChevronRight } from 'lucide-angular';

interface Testimonial {
  id: string;
  name: string;
  location: string;
  avatar: string;
  rating: number;
  text: string;
  date: string;
  dish?: string;
}

interface AmbianceFeature {
  id: string;
  title: string;
  description: string;
  icon: any;
  image: string;
  highlight: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: 'wambui-k',
    name: 'Wambui K.',
    location: 'Westlands, Nairobi',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    text: 'The nyama choma platter is absolutely phenomenal! The meat falls off the bone, and that chili sauce... perfection. My go-to spot for celebrating special occasions with family. The outdoor terrace at sunset is magical.',
    date: '2 weeks ago',
    dish: 'Nyama Choma Platter'
  },
  {
    id: 'james-m',
    name: 'James M.',
    location: 'Kilimani, Nairobi',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    text: 'Been coming here for 5 years and the Swahili fish curry never disappoints. The coconut broth is rich and aromatic, perfectly spiced. Service is warm and attentive without being intrusive. Authentic flavors done right.',
    date: '1 month ago',
    dish: 'Swahili Fish Curry'
  },
  {
    id: 'achieng-o',
    name: 'Achieng\'o O.',
    location: 'Lavington, Nairobi',
    avatar: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=100&h=100&fit=crop&crop=face',
    rating: 5,
    text: 'The Dawa cocktail is the best in Nairobi - hands down! Perfect balance of honey, lime and ginger. Live acoustic nights on Fridays create such a vibe. Private dining room is stunning for intimate gatherings. Highly recommend!',
    date: '3 weeks ago',
    dish: 'Dawa Cocktail'
  }
];

const AMBIANCE_FEATURES: AmbianceFeature[] = [
  {
    id: 'outdoor-terrace',
    title: 'Outdoor Terrace',
    description: 'Dine under the Nairobi sky with panoramic city views. Perfect for sunset cocktails and romantic dinners.',
    icon: Leaf,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop',
    highlight: 'Sunset Views'
  },
  {
    id: 'live-acoustic',
    title: 'Live Acoustic Nights',
    description: 'Every Friday & Saturday, talented local musicians create an intimate atmosphere with soulful African acoustics.',
    icon: Music,
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=300&fit=crop',
    highlight: 'Fri & Sat 7PM'
  },
  {
    id: 'private-dining',
    title: 'Private Dining',
    description: 'Elegant private room for up to 20 guests. Ideal for celebrations, business dinners, and intimate gatherings.',
    icon: Building2,
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400&h=300&fit=crop',
    highlight: 'Seats 20'
  }
];

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './testimonials.component.html',
  styleUrl: './testimonials.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'testimonials',
    class: 'py-20 lg:py-32 bg-charcoal'
  }
})
export class TestimonialsComponent implements OnInit, OnDestroy {
  // Icons
  readonly Star = Star;
  readonly MessageSquare = MessageSquare;
  readonly Users = Users;
  readonly Music = Music;
  readonly Leaf = Leaf;
  readonly Building2 = Building2;
  readonly ChevronLeft = ChevronLeft;
  readonly ChevronRight = ChevronRight;

  // Data
  readonly testimonials = TESTIMONIALS;
  readonly ambianceFeatures = AMBIANCE_FEATURES;

  // Carousel state
  readonly currentIndex = signal(0);
  readonly autoPlayInterval = signal<number | null>(null);

  // Computed
  readonly currentTestimonial = computed(() => this.testimonials[this.currentIndex()]);
  readonly prevIndex = computed(() => (this.currentIndex() - 1 + this.testimonials.length) % this.testimonials.length);
  readonly nextIndex = computed(() => (this.currentIndex() + 1) % this.testimonials.length);
  readonly prevTestimonial = computed(() => this.testimonials[this.prevIndex()]);
  readonly nextTestimonial = computed(() => this.testimonials[this.nextIndex()]);

  ngOnInit(): void {
    this.startAutoPlay();
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  startAutoPlay(): void {
    if (typeof window !== 'undefined') {
      const interval = window.setInterval(() => {
        this.next();
      }, 6000);
      this.autoPlayInterval.set(interval);
    }
  }

  stopAutoPlay(): void {
    const interval = this.autoPlayInterval();
    if (interval) {
      clearInterval(interval);
      this.autoPlayInterval.set(null);
    }
  }

  goTo(index: number): void {
    this.currentIndex.set(index);
    this.resetAutoPlay();
  }

  next(): void {
    this.currentIndex.update((i: number) => (i + 1) % this.testimonials.length);
  }

  prev(): void {
    this.currentIndex.update((i: number) => (i - 1 + this.testimonials.length) % this.testimonials.length);
  }

  private resetAutoPlay(): void {
    this.stopAutoPlay();
    this.startAutoPlay();
  }

  onMouseEnter(): void {
    this.stopAutoPlay();
  }

  onMouseLeave(): void {
    this.startAutoPlay();
  }

  generateStars(rating: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i < rating ? 1 : 0);
  }

  trackByTestimonialId(index: number, testimonial: Testimonial): string {
    return testimonial.id;
  }

  trackByAmbianceId(index: number, feature: AmbianceFeature): string {
    return feature.id;
  }
}