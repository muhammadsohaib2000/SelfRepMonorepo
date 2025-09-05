import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemHousingComponent } from './item-housing.component';

describe('ItemHousingComponent', () => {
  let component: ItemHousingComponent;
  let fixture: ComponentFixture<ItemHousingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemHousingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemHousingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
