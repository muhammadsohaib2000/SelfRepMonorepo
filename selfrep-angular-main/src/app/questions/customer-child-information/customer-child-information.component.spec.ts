import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerChildInformationComponent } from './customer-child-information.component';

describe('CustomerChildInformationComponent', () => {
  let component: CustomerChildInformationComponent;
  let fixture: ComponentFixture<CustomerChildInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerChildInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerChildInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
