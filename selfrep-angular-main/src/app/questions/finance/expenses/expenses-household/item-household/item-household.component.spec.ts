import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemHouseholdComponent } from './item-household.component';

describe('ItemHouseholdComponent', () => {
  let component: ItemHouseholdComponent;
  let fixture: ComponentFixture<ItemHouseholdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemHouseholdComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemHouseholdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
