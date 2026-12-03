import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Stripe, StripeCardElement, StripeElements, loadStripe } from '@stripe/stripe-js';

import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

export interface SimulatedPaymentResult {
  success: boolean;
  last4: string;
  brand: string;
  paymentMethodId?: string;
  message?: string;
}

@Component({
  selector: 'app-simulated-card-payment',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './simulated-card-payment.html',
})
export class SimulatedCardPayment implements AfterViewInit, OnDestroy {
  amount = input.required<number>();
  disabled = input<boolean>(false);

  cancel = output<void>();
  paymentCompleted = output<SimulatedPaymentResult>();

  private readonly cardContainer = viewChild<ElementRef<HTMLElement>>('cardElementContainer');

  holderName = '';
  cardComplete = signal(false);

  readonly isProcessing = signal(false);
  readonly isReady = signal(false);
  readonly errorMessage = signal<string | null>(null);

  private stripe: Stripe | null = null;
  private elements: StripeElements | null = null;
  private cardElement: StripeCardElement | null = null;

  async ngAfterViewInit(): Promise<void> {
    try {
      this.stripe = await loadStripe(environment.stripePublishableKey);
      const containerEl = this.cardContainer()?.nativeElement;

      if (!this.stripe || !containerEl) {
        this.errorMessage.set('Impossible de charger Stripe.js.');
        return;
      }

      this.elements = this.stripe.elements({ locale: 'fr' });
      this.cardElement = this.elements.create('card', {
        hidePostalCode: true,
      });

      this.cardElement.mount(containerEl);

      this.cardElement.on('change', (event) => {
        this.cardComplete.set(event.complete);
        this.errorMessage.set(event.error ? event.error.message : null);
      });

      this.isReady.set(true);
    } catch (err) {
      console.error('[SimulatedCardPayment] Erreur Stripe.js :', err);
      this.errorMessage.set('Erreur lors de l’initialisation de Stripe.');
    }
  }

  ngOnDestroy(): void {
    this.cardElement?.destroy();
  }

  async submitPayment(): Promise<void> {
    if (this.isProcessing() || this.disabled() || !this.stripe || !this.cardElement) {
      return;
    }

    if (!this.holderName.trim()) {
      this.errorMessage.set('Veuillez saisir le nom du titulaire de la carte.');
      return;
    }

    if (!this.cardComplete()) {
      this.errorMessage.set(
        'Veuillez compléter le numéro de carte, la date d’expiration et le CVC.',
      );
      return;
    }

    this.errorMessage.set(null);
    this.isProcessing.set(true);

    const { error, paymentMethod } = await this.stripe.createPaymentMethod({
      type: 'card',
      card: this.cardElement,
      billing_details: {
        name: this.holderName.trim(),
      },
    });

    this.isProcessing.set(false);

    const last4 = paymentMethod?.card?.last4 ?? '0000';
    const brand = paymentMethod?.card?.brand ?? 'Carte';

    if (error || !paymentMethod) {
      this.errorMessage.set(error?.message ?? 'Paiement refusé par Stripe (mode test).');
      this.paymentCompleted.emit({
        success: false,
        last4,
        brand,
        message: error?.message,
      });
      return;
    }

    this.paymentCompleted.emit({
      success: true,
      last4,
      brand,
      paymentMethodId: paymentMethod.id,
    });
  }
}
