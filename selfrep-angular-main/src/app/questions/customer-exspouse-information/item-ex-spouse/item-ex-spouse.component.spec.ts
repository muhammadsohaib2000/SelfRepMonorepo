import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemExSpouseComponent } from './item-ex-spouse.component';

describe('ItemExSpouseComponent', () => {
  let component: ItemExSpouseComponent;
  let fixture: ComponentFixture<ItemExSpouseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemExSpouseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemExSpouseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
