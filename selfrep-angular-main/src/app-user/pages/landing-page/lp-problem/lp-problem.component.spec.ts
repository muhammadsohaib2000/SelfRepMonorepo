import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpProblemComponent } from './lp-problem.component';

describe('LpProblemComponent', () => {
  let component: LpProblemComponent;
  let fixture: ComponentFixture<LpProblemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpProblemComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LpProblemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
