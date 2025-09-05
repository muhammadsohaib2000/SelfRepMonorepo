import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewEmploymentInformationComponent } from './preview-employment-information.component';

describe('PreviewEmploymentInformationComponent', () => {
  let component: PreviewEmploymentInformationComponent;
  let fixture: ComponentFixture<PreviewEmploymentInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewEmploymentInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewEmploymentInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
