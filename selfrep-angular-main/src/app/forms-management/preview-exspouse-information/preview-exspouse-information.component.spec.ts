import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewExspouseInformationComponent } from './preview-exspouse-information.component';

describe('PreviewExspouseInformationComponent', () => {
  let component: PreviewExspouseInformationComponent;
  let fixture: ComponentFixture<PreviewExspouseInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewExspouseInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewExspouseInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
