import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemOtherExpensesComponent } from './item-other-expenses.component';

describe('ItemOtherExpensesComponent', () => {
  let component: ItemOtherExpensesComponent;
  let fixture: ComponentFixture<ItemOtherExpensesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemOtherExpensesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemOtherExpensesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
