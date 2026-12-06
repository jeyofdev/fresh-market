import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductListSection } from './product-list-section';

describe('ProductListSection', () => {
  let component: ProductListSection;
  let fixture: ComponentFixture<ProductListSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductListSection],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListSection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
