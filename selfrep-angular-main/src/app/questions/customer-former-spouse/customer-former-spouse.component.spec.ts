import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerFormerSpouseComponent } from './customer-former-spouse.component';

describe('CustomerFormerSpouseComponent', () => {
  let component: CustomerFormerSpouseComponent;
  let fixture: ComponentFixture<CustomerFormerSpouseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerFormerSpouseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerFormerSpouseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
