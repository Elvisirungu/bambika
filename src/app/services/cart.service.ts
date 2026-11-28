import { isPlatformBrowser } from '@angular/common';
import { computed, effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { MENU_ITEMS, type SignatureDish } from '../data/menu-items';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

const CART_STORAGE_KEY = 'bambika-cart';
const MAX_QUANTITY = 20;
const MAX_UNIQUE_ITEMS = 25;

interface StoredCartItem {
  id: string;
  quantity: number;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly menuItemsById = new Map(MENU_ITEMS.map(item => [item.id, item]));

  readonly items = signal<CartItem[]>(this.readStoredItems());
  readonly isOpen = signal(false);
  readonly totalCount = computed(() => this.items().reduce((total, item) => total + item.quantity, 0));
  readonly subtotal = computed(() => this.items().reduce(
    (total, item) => total + this.getCanonicalPrice(item.id) * item.quantity,
    0
  ));
  readonly isEmpty = computed(() => this.items().length === 0);

  constructor() {
    effect(() => {
      if (!this.isBrowser) {
        return;
      }

      try {
        const storedItems: StoredCartItem[] = this.items().map(({ id, quantity }) => ({ id, quantity }));
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(storedItems));
      } catch (error) {
        console.warn('Unable to save the Bambika cart to local storage.', error);
      }
    });
  }

  addItem(dish: Pick<SignatureDish, 'id'>): void {
    const menuItem = this.menuItemsById.get(dish.id);
    if (!menuItem) {
      throw new Error(`Cannot add unknown menu item "${dish.id}" to the cart.`);
    }

    this.items.update(items => {
      const existing = items.find(item => item.id === menuItem.id);
      if (existing) {
        return items.map(item =>
          item.id === menuItem.id && item.quantity < MAX_QUANTITY
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      if (items.length >= MAX_UNIQUE_ITEMS) {
        return items;
      }

      return [...items, this.toCartItem(menuItem, 1)];
    });
  }

  increment(id: string): void {
    this.items.update(items => items.map(item =>
      item.id === id && item.quantity < MAX_QUANTITY
        ? { ...item, quantity: item.quantity + 1 }
        : item
    ));
  }

  decrement(id: string): void {
    this.items.update(items => items
      .map(item => item.id === id ? { ...item, quantity: item.quantity - 1 } : item)
      .filter(item => item.quantity > 0));
  }

  removeItem(id: string): void {
    this.items.update(items => items.filter(item => item.id !== id));
  }

  clearCart(): void {
    this.items.set([]);
  }

  openCart(): void {
    this.isOpen.set(true);
  }

  closeCart(): void {
    this.isOpen.set(false);
  }

  getCanonicalPrice(id: string): number {
    const menuItem = this.menuItemsById.get(id);
    if (!menuItem) {
      throw new Error(`Cannot calculate a total for unknown menu item "${id}".`);
    }
    return Number(menuItem.price.replace(/[^\d]/g, ''));
  }

  private readStoredItems(): CartItem[] {
    if (!this.isBrowser) {
      return [];
    }

    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored === null) {
        return [];
      }

      const parsed: unknown = JSON.parse(stored);
      if (!Array.isArray(parsed)) {
        this.clearStoredCart();
        return [];
      }

      const quantities = new Map<string, number>();
      for (const entry of parsed as unknown[]) {
        if (!this.isStoredCartItem(entry)) {
          this.clearStoredCart();
          return [];
        }

        const menuItem = this.menuItemsById.get(entry.id);
        if (!menuItem) {
          continue;
        }

        const quantity = Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(entry.quantity)));
        const existingQuantity = quantities.get(entry.id);
        if (existingQuantity !== undefined) {
          quantities.set(entry.id, Math.min(MAX_QUANTITY, existingQuantity + quantity));
        } else if (quantities.size < MAX_UNIQUE_ITEMS) {
          quantities.set(entry.id, quantity);
        }
      }

      return [...quantities].map(([id, quantity]) => {
        const menuItem = this.menuItemsById.get(id);
        if (!menuItem) {
          throw new Error(`Menu item "${id}" disappeared during cart hydration.`);
        }
        return this.toCartItem(menuItem, quantity);
      });
    } catch (error) {
      console.warn('Unable to read the Bambika cart from local storage.', error);
      this.clearStoredCart();
      return [];
    }
  }

  private isStoredCartItem(value: unknown): value is StoredCartItem {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return false;
    }

    const item = value as Record<string, unknown>;
    const keys = Object.keys(item).sort().join(',');
    return keys === 'id,quantity'
      && typeof item['id'] === 'string'
      && /^[a-z0-9-]{1,80}$/.test(item['id'])
      && typeof item['quantity'] === 'number'
      && Number.isFinite(item['quantity']);
  }

  private toCartItem(menuItem: SignatureDish, quantity: number): CartItem {
    return {
      id: menuItem.id,
      name: menuItem.name,
      price: this.getCanonicalPrice(menuItem.id),
      image: menuItem.image,
      quantity
    };
  }

  private clearStoredCart(): void {
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (error) {
      console.warn('Unable to clear invalid Bambika cart data from local storage.', error);
    }
  }
}
