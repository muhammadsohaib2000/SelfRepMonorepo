import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewAddressInformationComponent } from './preview-address-information.component';

describe('PreviewAddressInformationComponent', () => {
  let component: PreviewAddressInformationComponent;
  let fixture: ComponentFixture<PreviewAddressInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewAddressInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewAddressInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
