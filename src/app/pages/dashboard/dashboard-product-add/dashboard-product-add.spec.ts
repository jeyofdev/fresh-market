import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardProductAdd } from './dashboard-product-add';

describe('DashboardProductAdd', () => {
  let component: DashboardProductAdd;
  let fixture: ComponentFixture<DashboardProductAdd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardProductAdd],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardProductAdd);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
