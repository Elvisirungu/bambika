import { Component, computed, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule, Flame, Utensils, Coffee, Filter, X, Star, Leaf, WheatOff, Droplet } from 'lucide-angular';
import { CartService } from '../../services/cart.service';
import { MENU_ITEMS, type DishTag, type MenuCategory, type SignatureDish } from '../../data/menu-items';

const CATEGORIES: { value: MenuCategory; label: string; icon: any; count: number }[] = [
  { value: 'all', label: 'All', icon: Utensils, count: MENU_ITEMS.length },
  { value: 'grills', label: 'Grills', icon: Flame, count: MENU_ITEMS.filter(d => d.category === 'grills').length },
  { value: 'swahili', label: 'Swahili Classics', icon: Utensils, count: MENU_ITEMS.filter(d => d.category === 'swahili').length },
  { value: 'drinks', label: 'Drinks', icon: Coffee, count: MENU_ITEMS.filter(d => d.category === 'drinks').length }
];

const TAG_ICONS: Record<DishTag, any> = {
  'vegetarian': Leaf,
  'vegan': Leaf,
  'gluten-free': WheatOff,
  'spicy': Flame,
  'halal': Droplet,
  'chef-special': Star,
  'serves-2': Utensils
};

const TAG_LABELS: Record<DishTag, string> = {
  'vegetarian': 'Vegetarian',
  'vegan': 'Vegan',
  'gluten-free': 'Gluten-Free',
  'spicy': 'Spicy',
  'halal': 'Halal',
  'chef-special': 'Chef\'s Special',
  'serves-2': 'Serves 2'
};

const TAG_COLORS: Record<DishTag, string> = {
  'vegetarian': 'bg-green-100 text-green-700 border-green-200',
  'vegan': 'bg-green-100 text-green-700 border-green-200',
  'gluten-free': 'bg-amber-100 text-amber-700 border-amber-200',
  'spicy': 'bg-red-100 text-red-700 border-red-200',
  'halal': 'bg-blue-100 text-blue-700 border-blue-200',
  'chef-special': 'bg-gold-100 text-gold-700 border-gold-200',
  'serves-2': 'bg-purple-100 text-purple-700 border-purple-200'
};

@Component({
  selector: 'app-signature-menu',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './signature-menu.component.html',
  styleUrl: './signature-menu.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'menu',
    class: 'block'
  }
})
export class SignatureMenuComponent {
  readonly cartService = inject(CartService);

  // Icons
  readonly Filter = Filter;
  readonly X = X;
  readonly Star = Star;
  readonly Flame = Flame;
  readonly Utensils = Utensils;
  readonly Coffee = Coffee;
  readonly Leaf = Leaf;
  readonly WheatOff = WheatOff;
  readonly Droplet = Droplet;

  // Signals for reactive state
  readonly selectedCategory = signal<MenuCategory>('all');
  readonly isFilterOpen = signal(false);

  // Category config
  readonly categories = CATEGORIES;

  // All dishes
  readonly allDishes = MENU_ITEMS;

  // Tag configs
  readonly tagIcons = TAG_ICONS;
  readonly tagLabels = TAG_LABELS;
  readonly tagColors = TAG_COLORS;

  // Computed filtered dishes
  readonly filteredDishes = computed(() => {
    const category = this.selectedCategory();
    if (category === 'all') {
      return this.allDishes;
    }
    return this.allDishes.filter(dish => dish.category === category);
  });

  // Computed visible categories (for mobile filter)
  readonly visibleCategories = computed(() => this.categories.filter(c => c.value !== 'all'));

  selectCategory(category: MenuCategory): void {
    this.selectedCategory.set(category);
    this.isFilterOpen.set(false);
  }

  toggleFilter(): void {
    this.isFilterOpen.update((open: boolean) => !open);
  }

  getTagIcon(tag: DishTag): any {
    return this.tagIcons[tag] || this.Star;
  }

  getTagLabel(tag: DishTag): string {
    return this.tagLabels[tag] || tag;
  }

  getTagColor(tag: DishTag): string {
    return this.tagColors[tag] || 'bg-gray-100 text-gray-700 border-gray-200';
  }

  getCategoryLabel(category: MenuCategory): string {
    const cat = this.categories.find(c => c.value === category);
    return cat?.label || category;
  }

  getSelectedCategoryLabel(): string {
    return this.getCategoryLabel(this.selectedCategory());
  }

  getStaggerDelay(index: number): string {
    return `${100 + index * 100}ms`;
  }

  trackByDishId(index: number, dish: SignatureDish): string {
    return dish.id;
  }

  cartQuantity(id: string): number {
    return this.cartService.items().find(item => item.id === id)?.quantity ?? 0;
  }
}