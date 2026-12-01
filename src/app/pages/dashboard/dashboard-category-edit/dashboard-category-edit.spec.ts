import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardCategoryEdit } from './dashboard-category-edit';

describe('DashboardCategoryEdit', () => {
  let component: DashboardCategoryEdit;
  let fixture: ComponentFixture<DashboardCategoryEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardCategoryEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardCategoryEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
