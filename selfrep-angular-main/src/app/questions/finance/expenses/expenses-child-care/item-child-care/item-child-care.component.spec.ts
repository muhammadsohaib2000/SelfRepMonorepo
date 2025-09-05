import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemChildCareComponent } from './item-child-care.component';

describe('ItemChildCareComponent', () => {
  let component: ItemChildCareComponent;
  let fixture: ComponentFixture<ItemChildCareComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemChildCareComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ItemChildCareComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
