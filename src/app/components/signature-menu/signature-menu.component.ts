import { Component, computed, signal, ChangeDetectionStrategy } from '@angular/core';
import { LucideAngularModule, Flame, Utensils, Coffee, Filter, X, Star, Leaf, WheatOff, Droplet } from 'lucide-angular';

export type MenuCategory = 'all' | 'grills' | 'swahili' | 'drinks';

export interface SignatureDish {
  id: string;
  name: string;
  description: string;
  price: string;
  category: MenuCategory;
  image: string;
  tags: DishTag[];
  rating: number;
  reviewCount: number;
  isPopular: boolean;
}

export type DishTag = 'vegetarian' | 'vegan' | 'gluten-free' | 'spicy' | 'halal' | 'chef-special' | 'serves-2';

const ALL_DISHES: SignatureDish[] = [
  {
    id: 'nyama-choma-platter',
    name: 'Nyama Choma Platter',
    description: 'Succulent grilled goat ribs, kachumbari salad, ugali & signature chili sauce',
    price: 'KES 2,850',
    category: 'grills',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&h=450&fit=crop',
    tags: ['halal', 'chef-special', 'serves-2'],
    rating: 4.9,
    reviewCount: 234,
    isPopular: true
  },
  {
    id: 'mishkaki-skewers',
    name: 'Mishkaki Beef Skewers',
    description: 'Marinated beef cubes grilled over charcoal, served with coconut rice & tamarind glaze',
    price: 'KES 1,950',
    category: 'grills',
    image: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=600&h=450&fit=crop',
    tags: ['halal', 'spicy', 'gluten-free'],
    rating: 4.8,
    reviewCount: 189,
    isPopular: true
  },
  {
    id: 'swahili-fish-curry',
    name: 'Swahili Fish Curry',
    description: 'Fresh catch simmered in coconut-curry broth with turmeric, served with pilau rice',
    price: 'KES 2,450',
    category: 'swahili',
    image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600&h=450&fit=crop',
    tags: ['halal', 'gluten-free', 'chef-special'],
    rating: 4.9,
    reviewCount: 156,
    isPopular: true
  },
  {
    id: 'biryani-nyama',
    name: 'Biryani Ya Nyama',
    description: 'Fragrant basmati rice layered with spiced beef, raisins & fried onions',
    price: 'KES 2,200',
    category: 'swahili',
    image: 'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=600&h=450&fit=crop',
    tags: ['halal', 'serves-2'],
    rating: 4.7,
    reviewCount: 142,
    isPopular: false
  },
  {
    id: 'maharagwe-ya-nazi',
    name: 'Maharagwe Ya Nazi',
    description: 'Creamy coconut kidney beans with aromatic spices, served with chapati & kachumbari',
    price: 'KES 1,450',
    category: 'swahili',
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&h=450&fit=crop',
    tags: ['vegetarian', 'vegan', 'halal'],
    rating: 4.8,
    reviewCount: 98,
    isPopular: false
  },
  {
    id: 'dawa-cocktail',
    name: 'Dawa Cocktail',
    description: 'Kenya\'s signature vodka-honey-lime drink with ginger & brown sugar rim',
    price: 'KES 850',
    category: 'drinks',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=600&h=450&fit=crop',
    tags: ['chef-special'],
    rating: 4.9,
    reviewCount: 312,
    isPopular: true
  }
];

const CATEGORIES: { value: MenuCategory; label: string; icon: any; count: number }[] = [
  { value: 'all', label: 'All', icon: Utensils, count: ALL_DISHES.length },
  { value: 'grills', label: 'Grills', icon: Flame, count: ALL_DISHES.filter(d => d.category === 'grills').length },
  { value: 'swahili', label: 'Swahili Classics', icon: Utensils, count: ALL_DISHES.filter(d => d.category === 'swahili').length },
  { value: 'drinks', label: 'Drinks', icon: Coffee, count: ALL_DISHES.filter(d => d.category === 'drinks').length }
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
    class: 'py-20 lg:py-32'
  }
})
export class SignatureMenuComponent {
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
  readonly allDishes = ALL_DISHES;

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
}