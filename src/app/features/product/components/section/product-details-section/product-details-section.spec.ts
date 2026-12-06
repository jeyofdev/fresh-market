import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductDetailsSection } from './product-details-section';

describe('ProductDetailsSection', () => {
  let component: ProductDetailsSection;
  let fixture: ComponentFixture<ProductDetailsSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductDetailsSection],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetailsSection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
