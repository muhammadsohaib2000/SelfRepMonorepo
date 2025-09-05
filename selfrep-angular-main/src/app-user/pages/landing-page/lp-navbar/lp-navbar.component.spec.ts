import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LpNavbarComponent } from './lp-navbar.component';

describe('LpNavbarComponent', () => {
  let component: LpNavbarComponent;
  let fixture: ComponentFixture<LpNavbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LpNavbarComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LpNavbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
