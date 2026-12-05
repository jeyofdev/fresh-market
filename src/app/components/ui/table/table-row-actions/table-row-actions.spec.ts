import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TableRowActions } from './table-row-actions';

describe('TableRowActions', () => {
  let component: TableRowActions;
  let fixture: ComponentFixture<TableRowActions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableRowActions],
    }).compileComponents();

    fixture = TestBed.createComponent(TableRowActions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
