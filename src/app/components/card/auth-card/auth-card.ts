import { Component, input } from '@angular/core';

@Component({
  selector: 'app-auth-card',
  imports: [],
  templateUrl: './auth-card.html',
})
export class AuthCard {
  badgeIcon = input.required<string>();
  badgeLabel = input.required<string>();
  headline = input.required<string>();
  description = input.required<string>();
  imageSrc = input.required<string>();
  imageAlt = input.required<string>();
}
