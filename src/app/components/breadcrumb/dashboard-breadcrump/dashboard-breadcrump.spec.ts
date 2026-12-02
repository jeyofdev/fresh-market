import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DashbordBreadcrump } from './dashboard-breadcrump';

describe('DashboardBreadcrump', () => {
  let component: DashbordBreadcrump;
  let fixture: ComponentFixture<DashbordBreadcrump>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashbordBreadcrump],
    }).compileComponents();

    fixture = TestBed.createComponent(DashbordBreadcrump);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
