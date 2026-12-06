import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashboardProductEdit } from './dashboard-product-edit';

describe('DashboardProductEdit', () => {
  let component: DashboardProductEdit;
  let fixture: ComponentFixture<DashboardProductEdit>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardProductEdit],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardProductEdit);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
