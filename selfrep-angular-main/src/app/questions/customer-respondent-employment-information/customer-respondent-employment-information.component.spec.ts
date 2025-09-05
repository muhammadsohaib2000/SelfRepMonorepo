import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerRespondentEmploymentInformationComponent } from './customer-respondent-employment-information.component';

describe('CustomerRespondentEmploymentInformationComponent', () => {
  let component: CustomerRespondentEmploymentInformationComponent;
  let fixture: ComponentFixture<CustomerRespondentEmploymentInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerRespondentEmploymentInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerRespondentEmploymentInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
