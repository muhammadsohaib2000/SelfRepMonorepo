import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewChildrenInformationComponent } from './preview-children-information.component';

describe('PreviewChildrenInformationComponent', () => {
  let component: PreviewChildrenInformationComponent;
  let fixture: ComponentFixture<PreviewChildrenInformationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewChildrenInformationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewChildrenInformationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
