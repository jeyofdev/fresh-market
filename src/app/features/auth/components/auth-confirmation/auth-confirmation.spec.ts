import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthConfirmation } from './auth-confirmation';

describe('AuthConfirmation', () => {
  let component: AuthConfirmation;
  let fixture: ComponentFixture<AuthConfirmation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthConfirmation],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthConfirmation);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
