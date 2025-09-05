import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomerExspouseInformationComponent } from './customer-exspouse-information.component';

describe('CustomerExspouseInformationComponent', () => {
  let component: CustomerExspouseInformationComponent;
  let fixture: ComponentFixture<CustomerExspouseInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CustomerExspouseInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CustomerExspouseInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
