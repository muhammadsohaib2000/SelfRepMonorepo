import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewGeneralInformationComponent } from './preview-general-information.component';

describe('PreviewGeneralInformationComponent', () => {
  let component: PreviewGeneralInformationComponent;
  let fixture: ComponentFixture<PreviewGeneralInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewGeneralInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewGeneralInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
