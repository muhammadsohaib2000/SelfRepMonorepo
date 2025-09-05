import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewPreviousInformationComponent } from './preview-previous-information.component';

describe('PreviewPreviousInformationComponent', () => {
  let component: PreviewPreviousInformationComponent;
  let fixture: ComponentFixture<PreviewPreviousInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewPreviousInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewPreviousInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
