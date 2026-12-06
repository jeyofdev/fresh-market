import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TableRowEmpty } from './table-row-empty';

describe('TableRowEmpty', () => {
  let component: TableRowEmpty;
  let fixture: ComponentFixture<TableRowEmpty>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TableRowEmpty],
    }).compileComponents();

    fixture = TestBed.createComponent(TableRowEmpty);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
