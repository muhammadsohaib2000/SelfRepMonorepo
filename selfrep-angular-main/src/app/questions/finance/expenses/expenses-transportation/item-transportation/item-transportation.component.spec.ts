import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemTransportationComponent } from './item-transportation.component';

describe('ItemTransportationComponent', () => {
  let component: ItemTransportationComponent;
  let fixture: ComponentFixture<ItemTransportationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemTransportationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemTransportationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
