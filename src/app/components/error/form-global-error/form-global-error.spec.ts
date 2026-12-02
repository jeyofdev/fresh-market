import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormGlobalError } from './form-global-error';

describe('FormGlobalError', () => {
  let component: FormGlobalError;
  let fixture: ComponentFixture<FormGlobalError>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormGlobalError],
    }).compileComponents();

    fixture = TestBed.createComponent(FormGlobalError);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
