import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpOptionsComponent } from './lp-options.component';

describe('LpOptionsComponent', () => {
  let component: LpOptionsComponent;
  let fixture: ComponentFixture<LpOptionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpOptionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LpOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
