import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-dashboard-tab',
  imports: [],
  templateUrl: './dashboard-tab.html',
})
export class DashboardTab {
  tabId = input<string>();
  controls = input<string>();
  label = input.required<string>();
  active = input<boolean>(false);
  disabled = input<boolean>(false);

  selectTab = output<void>();

  readonly buttonClasses = computed(() => {
    const base =
      'px-gutter-lg py-gutter-xs rounded-full font-label text-label-lg transition-colors duration-state-change';

    if (this.disabled()) {
      return `${base} opacity-50 cursor-not-allowed text-light-on-surface-variant`;
    }

    return this.active()
      ? `${base} bg-light-primary text-light-on-primary`
      : `${base} text-light-on-surface-variant hover:text-light-on-surface`;
  });

  onClick(): void {
    if (!this.disabled()) {
      this.selectTab.emit();
    }
  }
}
