import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerGeneralInformationComponent } from './customer-general-information.component';

describe('GeneralInformationComponent', () => {
  let component: CustomerGeneralInformationComponent;
  let fixture: ComponentFixture<CustomerGeneralInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerGeneralInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerGeneralInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
