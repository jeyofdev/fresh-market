import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardProductsSection } from './dashboard-products-section';

describe('DashboardProductsSection', () => {
  let component: DashboardProductsSection;
  let fixture: ComponentFixture<DashboardProductsSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardProductsSection],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardProductsSection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
