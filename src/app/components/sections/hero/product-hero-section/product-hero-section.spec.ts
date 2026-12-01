import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductHeroSection } from './product-hero-section';

describe('ProductHeroSection', () => {
  let component: ProductHeroSection;
  let fixture: ComponentFixture<ProductHeroSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductHeroSection],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductHeroSection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
