import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemHealthComponent } from './item-health.component';

describe('ItemHealthComponent', () => {
  let component: ItemHealthComponent;
  let fixture: ComponentFixture<ItemHealthComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemHealthComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemHealthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
