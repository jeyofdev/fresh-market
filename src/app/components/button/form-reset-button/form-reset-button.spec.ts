import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormResetButton } from './form-reset-button';

describe('FormResetButton', () => {
  let component: FormResetButton;
  let fixture: ComponentFixture<FormResetButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormResetButton],
    }).compileComponents();

    fixture = TestBed.createComponent(FormResetButton);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
