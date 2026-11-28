import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MENU_ITEMS } from '../../data/menu-items';
import { CartService } from '../../services/cart.service';
import { CartDrawerComponent } from './cart-drawer.component';

describe('CartDrawerComponent M-Pesa checkout', () => {
  let fixture: ComponentFixture<CartDrawerComponent>;
  let component: CartDrawerComponent;
  let cartService: CartService;

  beforeEach(async () => {
    localStorage.removeItem('bambika-cart');
    await TestBed.configureTestingModule({ imports: [CartDrawerComponent] }).compileComponents();

    cartService = TestBed.inject(CartService);
    cartService.addItem(MENU_ITEMS[0]);
    cartService.openCart();
    fixture = TestBed.createComponent(CartDrawerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
    cartService.clearCart();
    localStorage.removeItem('bambika-cart');
    TestBed.resetTestingModule();
  });

  it('sanitizes and validates only ten-character alphanumeric receipt codes', () => {
    const codeInput = fixture.nativeElement.querySelector('#mpesa-code') as HTMLInputElement;

    codeInput.value = ' sjk-829 10pl ';
    codeInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.checkoutForm.controls.mpesaCode.value).toBe('SJK82910PL');
    expect(component.checkoutForm.controls.mpesaCode.valid).toBeTrue();

    codeInput.value = 'SJK82910PLX';
    codeInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(component.checkoutForm.controls.mpesaCode.valid).toBeFalse();
    expect(getSubmitButton().disabled).toBeTrue();
  });

  it('enables submission only when customer, payment, code, and spam checks pass', () => {
    component.checkoutForm.patchValue({
      customerName: 'Amina',
      deliveryArea: 'Westlands',
      mpesaCode: 'SJK82910PL'
    });
    fixture.detectChanges();
    expect(getSubmitButton().disabled).toBeTrue();

    component.checkoutForm.controls.paymentConfirmed.setValue(true);
    fixture.detectChanges();
    expect(getSubmitButton().disabled).toBeFalse();

    component.checkoutForm.controls.websiteUrl.setValue('bot-filled');
    fixture.detectChanges();
    expect(component.canSendPaidOrder()).toBeFalse();
    expect(getSubmitButton().disabled).toBeTrue();

    component.checkoutForm.controls.websiteUrl.setValue('');
    component.cooldownSeconds.set(5);
    fixture.detectChanges();
    expect(getSubmitButton().disabled).toBeTrue();
  });

  it('sends M-Pesa details before the itemized order with a protected WhatsApp URL', () => {
    component.checkoutForm.patchValue({
      customerName: 'Amina',
      deliveryArea: 'Westlands',
      mpesaCode: 'SJK82910PL',
      paymentConfirmed: true
    });
    const openSpy = spyOn(window, 'open');

    component.sendOrder();

    const [openedUrl, target, features] = openSpy.calls.mostRecent().args;
    if (!openedUrl) {
      throw new Error('Expected WhatsApp checkout URL to be opened');
    }
    const url = openedUrl.toString();
    expect(url.startsWith('https://wa.me/254112121429?text=')).toBeTrue();
    expect(target).toBe('_blank');
    expect(features).toBe('noopener,noreferrer');

    const message = new URL(url).searchParams.get('text') ?? '';
    expect(message.startsWith([
      'Payment Method: M-Pesa (0112121429)',
      'M-Pesa Code: SJK82910PL',
      'Amount Paid: KES 2,850'
    ].join('\n'))).toBeTrue();
    expect(message).toContain('1x Nyama Choma Platter — KES 2,850');
    expect(message).toContain('Fulfillment: Delivery');
    expect(message).toContain('Customer: Amina');
    expect(message.endsWith('(Pending staff M-Pesa SMS verification)')).toBeTrue();
    expect(component.cooldownSeconds()).toBe(15);
  });

  function getSubmitButton(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('.whatsapp-checkout') as HTMLButtonElement;
  }
});
