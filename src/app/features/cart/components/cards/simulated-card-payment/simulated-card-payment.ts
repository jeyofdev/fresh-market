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
import { environment } from '@environments/environment';

interface CreatePaymentIntentResponse {
  paymentIntentId: string;
  clientSecret: string;
}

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

  // Stripe Elements initialization
  async ngAfterViewInit(): Promise<void> {
    console.info('[Stripe] Initializing Stripe.js');

    try {
      this.stripe = await loadStripe(environment.stripePublishableKey);

      const containerEl = this.cardContainer()?.nativeElement;

      if (!this.stripe || !containerEl) {
        throw new Error('Impossible de charger Stripe.js.');
      }

      this.elements = this.stripe.elements({
        locale: 'fr',
      });

      this.cardElement = this.elements.create('card', {
        hidePostalCode: true,
      });

      this.cardElement.mount(containerEl);

      this.cardElement.on('change', (event) => {
        console.log('[Stripe] Card input state', {
          complete: event.complete,
          empty: event.empty,
          error: event.error?.message ?? null,
        });

        this.cardComplete.set(event.complete);

        this.errorMessage.set(event.error?.message ?? null);
      });

      this.isReady.set(true);

      console.info('[Stripe] Stripe Elements initialized');
    } catch (error) {
      console.error('[Stripe] Initialization error:', error);

      this.errorMessage.set(
        error instanceof Error ? error.message : 'Erreur lors de l’initialisation de Stripe.',
      );
    }
  }

  // Component cleanup
  ngOnDestroy(): void {
    this.cardElement?.destroy();
  }

  // Payment processing
  async submitPayment(): Promise<void> {
    console.log('[Stripe] Pre-payment validation', {
      stripeReady: Boolean(this.stripe),
      cardElementReady: Boolean(this.cardElement),
      cardComplete: this.cardComplete(),
      isReady: this.isReady(),
      holderName: Boolean(this.holderName.trim()),
    });

    if (this.isProcessing() || this.disabled() || !this.stripe || !this.cardElement) {
      console.warn('[Stripe] Payment unavailable: component is not ready');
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

    if (!this.email()?.trim()) {
      this.errorMessage.set('L’adresse e-mail du client est obligatoire.');
      return;
    }

    this.errorMessage.set(null);
    this.isProcessing.set(true);

    try {
      // Create the PaymentIntent on the server
      const payload = {
        amount: Math.round(this.amount() * 100),
        customerName: this.holderName.trim(),
        customerEmail: this.email().trim(),
        billingName: this.holderName.trim(),
        billingEmail: this.email().trim(),
      };

      console.info('[Stripe] 1. Creating PaymentIntent', {
        amount: payload.amount,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        billingName: payload.billingName,
        billingEmail: payload.billingEmail,
      });

      const response = await fetch('http://localhost:3001/api/payments/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (!response.ok) {
        console.error('[Stripe] Server error', {
          status: response.status,
          response: responseData,
        });

        throw new Error(responseData.error || 'Impossible de créer le paiement Stripe.');
      }

      const { clientSecret, paymentIntentId } = responseData as CreatePaymentIntentResponse;

      if (!clientSecret || !paymentIntentId) {
        throw new Error('Les informations du PaymentIntent sont incomplètes.');
      }

      this.paymentIntentId = paymentIntentId;

      console.info('[Stripe] 2. PaymentIntent created', {
        paymentIntentId,
        clientSecretReceived: Boolean(clientSecret),
      });

      // Create the payment method
      console.info('[Stripe] 3. Creating payment method');

      const { error: methodError, paymentMethod } = await this.stripe.createPaymentMethod({
        type: 'card',
        card: this.cardElement,
        billing_details: {
          name: this.holderName.trim(),
          email: this.email().trim(),
        },
      });

      if (methodError || !paymentMethod) {
        console.error('[Stripe] PaymentMethod creation error', methodError);

        throw new Error(methodError?.message ?? 'Impossible de créer le moyen de paiement.');
      }

      console.info('[Stripe] 4. Payment method created', {
        paymentMethodId: paymentMethod.id,
        brand: paymentMethod.card?.brand,
        last4: paymentMethod.card?.last4,
      });

      // Confirm the payment
      console.info('[Stripe] 5. Confirming payment');

      const { error: confirmationError, paymentIntent } = await this.stripe.confirmCardPayment(
        clientSecret,
        {
          payment_method: paymentMethod.id,
        },
      );

      if (confirmationError) {
        console.error('[Stripe] Payment confirmation failed', {
          type: confirmationError.type,
          code: confirmationError.code,
          message: confirmationError.message,
        });

        throw new Error(confirmationError.message);
      }

      if (!paymentIntent) {
        throw new Error('Stripe ne retourne aucun PaymentIntent.');
      }

      console.info('[Stripe] 6. Payment status', {
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
      });

      if (paymentIntent.status !== 'succeeded') {
        throw new Error(`Le paiement n’a pas été confirmé. Statut : ${paymentIntent.status}`);
      }

      // Payment successfully confirmed
      console.info('[Stripe] 7. Payment successfully confirmed');

      this.paymentCompleted.emit({
        success: true,
        last4: paymentMethod.card?.last4 ?? '0000',
        brand: paymentMethod.card?.brand ?? 'Carte',
        paymentMethodId: paymentMethod.id,
        paymentIntentId: paymentIntent.id,
      });
    } catch (error) {
      console.error('[Stripe] Payment error:', error);

      this.errorMessage.set(
        error instanceof Error ? error.message : 'Une erreur est survenue pendant le paiement.',
      );
    } finally {
      this.isProcessing.set(false);
    }
  }
}
