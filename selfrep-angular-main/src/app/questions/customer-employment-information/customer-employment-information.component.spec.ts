import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerEmploymentInformationComponent } from './customer-employment-information.component';

describe('CustomerEmploymentInformationComponent', () => {
  let component: CustomerEmploymentInformationComponent;
  let fixture: ComponentFixture<CustomerEmploymentInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerEmploymentInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerEmploymentInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
