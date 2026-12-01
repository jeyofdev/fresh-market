import { Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export type NavLinkVariant = 'nav' | 'outline' | 'primary';

@Component({
  selector: 'app-nav-link',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './nav-link.html',
  styleUrl: './nav-link.css',
})
export class NavLink {
  routerLink = input.required<string | any[]>();
  label = input.required<string>();
  icon = input.required<string>();
  variant = input<NavLinkVariant>('nav');
  badgeCount = input<number | null>(null);
  ariaLabel = input<string | null>(null);
  linkId = input<string | null>(null);
  active = input<boolean>(false);

  computedAriaLabel = computed(() => {
    const custom = this.ariaLabel();
    if (custom) return custom;
    const count = this.badgeCount();
    return count !== null ? `${this.label()} (${count} articles)` : null;
  });

  linkClasses = computed(() => {
    const base =
      'inline-flex items-center rounded-full transition-colors duration-state-change ease-state-change';

    switch (this.variant()) {
      case 'primary':
        return `${base} justify-center gap-gutter-xs px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary hover:bg-light-primary-container`;
      case 'outline':
        return `${base} gap-gutter-sm px-gutter-md py-gutter-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low`;
      case 'nav':
      default:
        return this.active()
          ? `${base} gap-gutter-xs px-gutter-md py-gutter-sm bg-light-secondary-container text-light-on-secondary-container`
          : `${base} gap-gutter-xs px-gutter-md py-gutter-sm border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low`;
    }
  });

  iconClasses = computed(() => {
    return this.variant() === 'outline'
      ? 'material-symbols-outlined text-title-md text-light-primary'
      : 'material-symbols-outlined text-title-md';
  });
}
