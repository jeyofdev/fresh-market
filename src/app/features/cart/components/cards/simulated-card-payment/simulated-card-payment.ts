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
import { SimulatedPaymentResult } from '@features/order/models/simulated-payment-result.model';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-simulated-card-payment',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './simulated-card-payment.html',
})
export class SimulatedCardPayment implements AfterViewInit, OnDestroy {
  amount = input.required<number>();
  disabled = input<boolean>(false);
  email = input.required<string>();
  paymentIntentId?: string;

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

    try {
      // Server-side PaymentIntent creation
      const response = await fetch('http://localhost:3001/api/payments/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(this.amount() * 100),
          email: this.email(),
          customerName: this.holderName.trim(),
          billingName: this.holderName.trim(),
          billingEmail: this.email(),
        }),
      });

      if (!response.ok) {
        throw new Error('Impossible de créer le paiement Stripe.');
      }

      const { clientSecret } = await response.json();

      if (!clientSecret) {
        throw new Error('Le clientSecret Stripe est introuvable.');
      }

      // Payment method creation
      const { error: methodError, paymentMethod } = await this.stripe.createPaymentMethod({
        type: 'card',
        card: this.cardElement,
        billing_details: {
          name: this.holderName.trim(),
          email: this.email(),
        },
      });

      if (methodError || !paymentMethod) {
        throw new Error(methodError?.message ?? 'Impossible de créer le moyen de paiement.');
      }

      // Payment confirmation
      const { error, paymentIntent } = await this.stripe.confirmCardPayment(clientSecret, {
        payment_method: paymentMethod.id,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!paymentIntent || paymentIntent.status !== 'succeeded') {
        throw new Error('Le paiement n’a pas été confirmé.');
      }

      // Payment confirmed: transmitting identifiers
      this.paymentCompleted.emit({
        success: true,
        last4: paymentMethod.card?.last4 ?? '0000',
        brand: paymentMethod.card?.brand ?? 'Carte',
        paymentMethodId: paymentMethod.id,
        paymentIntentId: paymentIntent.id,
      });
    } catch (error) {
      console.error('[SimulatedCardPayment] Erreur de paiement :', error);

      this.errorMessage.set(
        error instanceof Error ? error.message : 'Une erreur est survenue pendant le paiement.',
      );
    } finally {
      this.isProcessing.set(false);
    }
  }
}
