import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrderConfirmedCard } from './order-confirmed-card';

describe('OrderConfirmedCard', () => {
  let component: OrderConfirmedCard;
  let fixture: ComponentFixture<OrderConfirmedCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderConfirmedCard],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderConfirmedCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
