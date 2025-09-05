import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChildSupportCalculatorComponent } from './child-support-calc.component';

describe('ChildSupportCalculatorComponent', () => {
  let component: ChildSupportCalculatorComponent;
  let fixture: ComponentFixture<ChildSupportCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChildSupportCalculatorComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChildSupportCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
