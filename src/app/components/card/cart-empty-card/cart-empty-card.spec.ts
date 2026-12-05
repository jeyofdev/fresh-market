import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CartEmptyCard } from './cart-empty-card';

describe('CartEmptyCard', () => {
  let component: CartEmptyCard;
  let fixture: ComponentFixture<CartEmptyCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartEmptyCard],
    }).compileComponents();

    fixture = TestBed.createComponent(CartEmptyCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
