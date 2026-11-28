import { TestBed } from '@angular/core/testing';
import { MENU_ITEMS } from '../data/menu-items';
import { CartService } from './cart.service';

const CART_STORAGE_KEY = 'bambika-cart';

describe('CartService security', () => {
  beforeEach(() => {
    localStorage.removeItem(CART_STORAGE_KEY);
    TestBed.configureTestingModule({ providers: [CartService] });
  });

  afterEach(() => {
    localStorage.removeItem(CART_STORAGE_KEY);
    TestBed.resetTestingModule();
  });

  it('hydrates canonical item data, clamps quantities, and persists only ids and quantities', () => {
    const dish = MENU_ITEMS[0];
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([
      { id: dish.id, quantity: 25 },
      { id: 'unknown-dish', quantity: 3 }
    ]));

    const cart = TestBed.inject(CartService);
    expect(cart.items()).toEqual([{
      id: dish.id,
      name: dish.name,
      price: 2850,
      image: dish.image,
      quantity: 20
    }]);

    TestBed.flushEffects();
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? 'null')).toEqual([
      { id: dish.id, quantity: 20 }
    ]);
  });

  it('uses the catalog instead of dish data supplied by a caller and caps quantity at 20', () => {
    const dish = MENU_ITEMS[0];
    const forgedDish = { id: dish.id, name: 'Forged name', price: 1, image: 'https://attacker.example/image.png' };
    const cart = TestBed.inject(CartService);

    cart.addItem(forgedDish);
    for (let index = 0; index < 25; index++) {
      cart.increment(dish.id);
    }

    expect(cart.items()).toEqual([{
      id: dish.id,
      name: dish.name,
      price: 2850,
      image: dish.image,
      quantity: 20
    }]);
  });

  it('uses the catalog price when calculating totals', () => {
    const dish = MENU_ITEMS[0];
    const cart = TestBed.inject(CartService);
    cart.items.set([{
      id: dish.id,
      name: dish.name,
      price: 1,
      image: dish.image,
      quantity: 2
    }]);

    expect(cart.subtotal()).toBe(5700);
  });

  it('clears malformed persisted JSON without throwing', () => {
    localStorage.setItem(CART_STORAGE_KEY, '{invalid');
    const warning = spyOn(console, 'warn');

    const cart = TestBed.inject(CartService);

    expect(cart.items()).toEqual([]);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
    expect(warning).toHaveBeenCalled();
  });

  it('clears persisted product fields instead of trusting them', () => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([{
      id: MENU_ITEMS[0].id,
      quantity: 2,
      price: 1
    }]));

    const cart = TestBed.inject(CartService);

    expect(cart.items()).toEqual([]);
    expect(localStorage.getItem(CART_STORAGE_KEY)).toBeNull();
  });
});
