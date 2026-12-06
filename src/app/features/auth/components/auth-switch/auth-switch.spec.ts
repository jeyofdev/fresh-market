import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuthSwitch } from './auth-switch';

describe('AuthSwitch', () => {
  let component: AuthSwitch;
  let fixture: ComponentFixture<AuthSwitch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthSwitch],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthSwitch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
