import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemUtilitiesComponent } from './item-utilities.component';

describe('ItemUtilitiesComponent', () => {
  let component: ItemUtilitiesComponent;
  let fixture: ComponentFixture<ItemUtilitiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemUtilitiesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemUtilitiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
