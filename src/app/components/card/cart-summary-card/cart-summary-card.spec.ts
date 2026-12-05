import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CartSummaryCard } from './cart-summary-card';

describe('CartSummaryCard', () => {
  let component: CartSummaryCard;
  let fixture: ComponentFixture<CartSummaryCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartSummaryCard],
    }).compileComponents();

    fixture = TestBed.createComponent(CartSummaryCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
