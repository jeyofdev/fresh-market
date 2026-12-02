import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductStatCard } from './product-stat-card';

describe('ProductStatCard', () => {
  let component: ProductStatCard;
  let fixture: ComponentFixture<ProductStatCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductStatCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductStatCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
