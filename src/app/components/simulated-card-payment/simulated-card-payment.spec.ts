import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SimulatedCardPayment } from './simulated-card-payment';

describe('SimulatedCardPayment', () => {
  let component: SimulatedCardPayment;
  let fixture: ComponentFixture<SimulatedCardPayment>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SimulatedCardPayment],
    }).compileComponents();

    fixture = TestBed.createComponent(SimulatedCardPayment);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
