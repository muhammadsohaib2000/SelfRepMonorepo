import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerPreviousCourtInformationComponent } from './customer-previous-court-information.component';

describe('CustomerPreviousCourtInformationComponent', () => {
  let component: CustomerPreviousCourtInformationComponent;
  let fixture: ComponentFixture<CustomerPreviousCourtInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerPreviousCourtInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerPreviousCourtInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
