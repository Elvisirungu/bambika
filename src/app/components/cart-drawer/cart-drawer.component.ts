import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, HostListener, inject, PLATFORM_ID, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, MessageSquare, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-angular';
import { environment } from '../../../environments/environment';
import { CartService } from '../../services/cart.service';
import { sanitizeInput, sanitizeMpesaCode } from '../../utils/sanitize.util';

type Fulfillment = 'delivery' | 'pickup';
type CheckoutField = 'customerName' | 'deliveryArea' | 'orderNotes';
type CopyStatus = 'idle' | 'copied' | 'failed';

const MPESA_PAYMENT_NUMBER = '0112121429';
const MPESA_CODE_PATTERN = /^[A-Z0-9]{10}$/;

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [LucideAngularModule, ReactiveFormsModule],
  templateUrl: './cart-drawer.component.html',
  styleUrl: './cart-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CartDrawerComponent {
  readonly cartService = inject(CartService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly destroyRef = inject(DestroyRef);
  readonly fulfillment = signal<Fulfillment>('delivery');
  readonly cooldownSeconds = signal(0);
  readonly cooldownActive = computed(() => this.cooldownSeconds() > 0);
  private readonly formRevision = signal(0);
  readonly checkoutError = signal<string | null>(null);
  readonly copyStatus = signal<CopyStatus>('idle');
  private cooldownTimer: ReturnType<typeof setInterval> | null = null;
  private copyFeedbackTimer: ReturnType<typeof setTimeout> | null = null;

  readonly X = X;
  readonly Minus = Minus;
  readonly Plus = Plus;
  readonly ShoppingBag = ShoppingBag;
  readonly Trash2 = Trash2;
  readonly MessageSquare = MessageSquare;
  readonly mpesaPaymentNumber = MPESA_PAYMENT_NUMBER;

  readonly checkoutForm = new FormGroup({
    customerName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(60)]
    }),
    deliveryArea: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2), Validators.maxLength(100)]
    }),
    orderNotes: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(200)]
    }),
    mpesaCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(MPESA_CODE_PATTERN)]
    }),
    paymentConfirmed: new FormControl(false, {
      nonNullable: true,
      validators: [Validators.requiredTrue]
    }),
    websiteUrl: new FormControl('', { nonNullable: true })
  });

  constructor() {
    const formChanges = this.checkoutForm.valueChanges.subscribe(() => {
      this.formRevision.update(revision => revision + 1);
    });
    this.destroyRef.onDestroy(() => {
      formChanges.unsubscribe();
      if (this.cooldownTimer !== null) {
        clearInterval(this.cooldownTimer);
      }
      if (this.copyFeedbackTimer !== null) {
        clearTimeout(this.copyFeedbackTimer);
      }
    });
  }

  selectFulfillment(fulfillment: Fulfillment): void {
    this.fulfillment.set(fulfillment);
    const deliveryArea = this.checkoutForm.controls.deliveryArea;
    if (fulfillment === 'delivery') {
      deliveryArea.setValidators([Validators.required, Validators.minLength(2), Validators.maxLength(100)]);
    } else {
      deliveryArea.clearValidators();
    }
    deliveryArea.updateValueAndValidity();
  }

  sanitizeField(field: CheckoutField, event: Event): void {
    const input = event.target as HTMLInputElement | HTMLTextAreaElement | null;
    if (!input) {
      return;
    }

    const sanitized = this.sanitizeCheckoutValue(field, input.value);
    input.value = sanitized;
    this.checkoutForm.controls[field].setValue(sanitized);
  }

  sanitizeMpesaCodeField(event: Event): void {
    const input = event.target as HTMLInputElement | null;
    if (!input) {
      return;
    }

    const sanitized = sanitizeMpesaCode(input.value);
    input.value = sanitized;
    this.checkoutForm.controls.mpesaCode.setValue(sanitized);
  }

  async copyMpesaNumber(): Promise<void> {
    if (!this.isBrowser) {
      return;
    }

    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText('0112121429');
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      try {
        copied = this.copyNumberFallback();
      } catch {
        copied = false;
      }
    }

    this.copyStatus.set(copied ? 'copied' : 'failed');
    if (this.copyFeedbackTimer !== null) {
      clearTimeout(this.copyFeedbackTimer);
    }
    this.copyFeedbackTimer = setTimeout(() => this.copyStatus.set('idle'), 2500);
  }

  canSendPaidOrder(): boolean {
    this.formRevision();
    return !this.cartService.isEmpty()
      && this.checkoutForm.valid
      && MPESA_CODE_PATTERN.test(this.checkoutForm.controls.mpesaCode.value)
      && this.checkoutForm.controls.paymentConfirmed.value
      && this.checkoutForm.controls.websiteUrl.value === ''
      && !this.cooldownActive();
  }

  getOrderHelperText(): string {
    if (this.checkoutForm.controls.websiteUrl.value !== '') {
      return 'Complete all required details to enable WhatsApp checkout.';
    }

    const missing: string[] = [];
    const controls = this.checkoutForm.controls;
    if (controls.customerName.invalid) {
      missing.push('a valid customer name');
    }
    if (this.fulfillment() === 'delivery' && controls.deliveryArea.invalid) {
      missing.push('a valid delivery area');
    }
    if (controls.mpesaCode.invalid) {
      missing.push('a valid 10-character M-Pesa code');
    }
    if (controls.paymentConfirmed.invalid) {
      missing.push('payment confirmation');
    }
    if (controls.orderNotes.invalid) {
      missing.push('order notes within 200 characters');
    }
    if (this.cooldownActive()) {
      missing.push(`the ${this.cooldownSeconds()}-second cooldown to finish`);
    }

    return missing.length > 0
      ? `To send your paid order, complete ${missing.join(', ')}.`
      : 'Payment details are ready. Send your paid order to Bambika on WhatsApp.';
  }

  formatKes(amount: number): string {
    return new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 }).format(amount);
  }

  sendOrder(): void {
    if (this.checkoutForm.controls.websiteUrl.value !== '') {
      return;
    }
    if (this.cooldownActive()) {
      return;
    }

    const controls = this.checkoutForm.controls;
    controls.customerName.setValue(this.sanitizeCheckoutValue('customerName', controls.customerName.value), { emitEvent: false });
    controls.deliveryArea.setValue(this.sanitizeCheckoutValue('deliveryArea', controls.deliveryArea.value), { emitEvent: false });
    controls.orderNotes.setValue(this.sanitizeCheckoutValue('orderNotes', controls.orderNotes.value), { emitEvent: false });
    controls.mpesaCode.setValue(sanitizeMpesaCode(controls.mpesaCode.value), { emitEvent: false });
    this.checkoutForm.markAllAsTouched();
    if (!this.canSendPaidOrder()) {
      return;
    }

    const { customerName, deliveryArea, orderNotes, mpesaCode } = this.checkoutForm.getRawValue();
    const orderLines = this.cartService.items().map(item =>
      `${item.quantity}x ${item.name} — KES ${this.formatKes(this.cartService.getCanonicalPrice(item.id) * item.quantity)}`
    );
    const fulfillment = this.fulfillment() === 'delivery' ? 'Delivery' : 'Pickup';
    const message = [
      `Payment Method: M-Pesa (${MPESA_PAYMENT_NUMBER})`,
      `M-Pesa Code: ${mpesaCode}`,
      `Amount Paid: KES ${this.formatKes(this.cartService.subtotal())}`,
      '',
      `Hello! I'd like to place an order from ${environment.restaurant.name}.`,
      '',
      'Order:',
      ...orderLines,
      '',
      `Fulfillment: ${fulfillment}`,
      ...(this.fulfillment() === 'delivery' ? [`Delivery area: ${deliveryArea}`] : []),
      `Customer: ${customerName}`,
      ...(orderNotes ? [`Notes: ${orderNotes}`] : []),
      '',
      '(Pending staff M-Pesa SMS verification)'
    ].join('\n');

    const whatsappNumber = environment.restaurant.whatsappNumber;
    if (!/^\d{10,15}$/.test(whatsappNumber)) {
      this.checkoutError.set('WhatsApp checkout is unavailable. Please contact the restaurant directly.');
      return;
    }

    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    if (!url.startsWith('https://wa.me/')) {
      this.checkoutError.set('Unable to prepare a secure WhatsApp order link.');
      return;
    }

    if (this.isBrowser) {
      this.checkoutError.set(null);
      this.startCooldown();
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  }

  private startCooldown(): void {
    if (this.cooldownTimer !== null) {
      clearInterval(this.cooldownTimer);
    }

    this.cooldownSeconds.set(15);
    this.cooldownTimer = setInterval(() => {
      this.cooldownSeconds.update(seconds => {
        if (seconds <= 1) {
          if (this.cooldownTimer !== null) {
            clearInterval(this.cooldownTimer);
            this.cooldownTimer = null;
          }
          return 0;
        }
        return seconds - 1;
      });
    }, 1000);
  }

  private sanitizeCheckoutValue(field: CheckoutField, value: string): string {
    const sanitized = sanitizeInput(value);
    return field === 'orderNotes' ? sanitized : sanitized.replace(/\n/g, ' ').trim();
  }

  private copyNumberFallback(): boolean {
    const textarea = document.createElement('textarea');
    textarea.value = '0112121429';
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      return document.execCommand('copy');
    } finally {
      textarea.remove();
    }
  }

  closeCart(): void {
    this.cartService.closeCart();
  }

  @HostListener('document:keydown.escape')
  closeOnEscape(): void {
    if (this.cartService.isOpen()) {
      this.closeCart();
    }
  }
}
