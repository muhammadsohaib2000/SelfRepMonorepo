import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpShowcaseComponent } from './lp-showcase.component';

describe('LpShowcaseComponent', () => {
  let component: LpShowcaseComponent;
  let fixture: ComponentFixture<LpShowcaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpShowcaseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LpShowcaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
