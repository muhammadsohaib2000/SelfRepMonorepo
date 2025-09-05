import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewRespondentInfoComponent } from './preview-respondent-info.component';

describe('PreviewRespondentInfoComponent', () => {
  let component: PreviewRespondentInfoComponent;
  let fixture: ComponentFixture<PreviewRespondentInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewRespondentInfoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewRespondentInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
