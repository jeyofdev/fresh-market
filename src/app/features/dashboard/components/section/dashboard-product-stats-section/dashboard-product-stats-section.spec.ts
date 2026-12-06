import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardProductStatsSection } from './dashboard-product-stats-section';

describe('DashboardProductStatsSection', () => {
  let component: DashboardProductStatsSection;
  let fixture: ComponentFixture<DashboardProductStatsSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardProductStatsSection],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardProductStatsSection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
