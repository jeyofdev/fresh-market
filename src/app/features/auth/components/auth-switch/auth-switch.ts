import { Component, computed, input, signal } from '@angular/core';

import { AuthSwitchVariant } from '@shared/types/type';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-auth-switch',
  imports: [RouterLink],
  templateUrl: './auth-switch.html',
})
export class AuthSwitch {
  variant = input<AuthSwitchVariant>('to-register');

  switchConfigs = signal({
    'to-register': {
      prompt: 'Pas encore de compte ?',
      linkLabel: 'Créer un compte',
      route: '/auth/register',
    },
    'to-login': {
      prompt: 'Déjà inscrit ?',
      linkLabel: 'Se connecter',
      route: '/auth/login',
    },
  });

  readonly config = computed(() => this.switchConfigs()[this.variant()]);
}
