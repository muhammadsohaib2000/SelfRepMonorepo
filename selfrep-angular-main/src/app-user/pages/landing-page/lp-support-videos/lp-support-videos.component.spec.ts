import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpSupportVideosComponent } from './lp-support-videos.component';

describe('LpSupportVideosComponent', () => {
  let component: LpSupportVideosComponent;
  let fixture: ComponentFixture<LpSupportVideosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpSupportVideosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LpSupportVideosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
