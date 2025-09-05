import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerAddressInformationComponent } from './customer-address-information.component';

describe('CustomerAddressInformationComponent', () => {
  let component: CustomerAddressInformationComponent;
  let fixture: ComponentFixture<CustomerAddressInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerAddressInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerAddressInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
