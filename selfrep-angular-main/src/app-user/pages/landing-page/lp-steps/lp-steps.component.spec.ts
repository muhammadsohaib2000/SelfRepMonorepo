import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpStepsComponent } from './lp-steps.component';

describe('LpStepsComponent', () => {
  let component: LpStepsComponent;
  let fixture: ComponentFixture<LpStepsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpStepsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LpStepsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
