import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RelatedProductSection } from './related-product-section';

describe('RelatedProductSection', () => {
  let component: RelatedProductSection;
  let fixture: ComponentFixture<RelatedProductSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RelatedProductSection],
    }).compileComponents();

    fixture = TestBed.createComponent(RelatedProductSection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
