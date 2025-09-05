import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemMonthlyAutomaticDeductionsComponent } from './item-monthly-automatic-deductions.component';

describe('ItemMonthlyAutomaticDeductionsComponent', () => {
  let component: ItemMonthlyAutomaticDeductionsComponent;
  let fixture: ComponentFixture<ItemMonthlyAutomaticDeductionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemMonthlyAutomaticDeductionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemMonthlyAutomaticDeductionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
