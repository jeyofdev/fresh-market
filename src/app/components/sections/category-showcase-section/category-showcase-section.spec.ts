import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategoryShowcaseSection } from './category-showcase-section';

describe('CategoryShowcaseSection', () => {
  let component: CategoryShowcaseSection;
  let fixture: ComponentFixture<CategoryShowcaseSection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoryShowcaseSection],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoryShowcaseSection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
