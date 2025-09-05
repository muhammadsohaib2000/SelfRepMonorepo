import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemPersonalExpensesComponent } from './item-personal-expenses.component';

describe('ItemPersonalExpensesComponent', () => {
  let component: ItemPersonalExpensesComponent;
  let fixture: ComponentFixture<ItemPersonalExpensesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemPersonalExpensesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemPersonalExpensesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
