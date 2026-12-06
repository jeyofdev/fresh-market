import { Component, computed, input, output } from '@angular/core';

import { AuthConfirmationVariant } from '@shared/types/type';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-auth-confirmation',
  imports: [RouterLink],
  templateUrl: './auth-confirmation.html',
})
export class AuthConfirmation {
  variant = input<AuthConfirmationVariant>('login');
  email = input<string | undefined>('');
  roleLabel = input<string>('Client');
  description = input<string>('');

  logout = output<void>();

  readonly title = computed(() =>
    this.variant() === 'register' ? 'Compte créé' : 'Session active',
  );

  readonly roleRowLabel = computed(() =>
    this.variant() === 'register' ? 'Rôle attribué' : 'Rôle détecté',
  );

  readonly resolvedDescription = computed(() => {
    const custom = this.description().trim();
    if (custom) return custom;

    return this.variant() === 'register'
      ? 'Barre de navigation adaptée : Catalogue, Panier persistant et Déconnexion.'
      : 'Connecté en tant que membre FreshMarket.';
  });
}
