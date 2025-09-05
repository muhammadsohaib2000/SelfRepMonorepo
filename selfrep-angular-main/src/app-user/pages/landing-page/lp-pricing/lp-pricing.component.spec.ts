import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpPricingComponent } from './lp-pricing.component';

describe('LpPricingComponent', () => {
  let component: LpPricingComponent;
  let fixture: ComponentFixture<LpPricingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpPricingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LpPricingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
