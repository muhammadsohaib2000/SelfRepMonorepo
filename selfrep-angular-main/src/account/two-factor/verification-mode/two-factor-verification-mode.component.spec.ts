import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TwoFactorVerificationModeComponent } from './two-factor-verification-mode.component';

describe('TwoFactorVerificationModeComponent', () => {
    let component: TwoFactorVerificationModeComponent;
    let fixture: ComponentFixture<TwoFactorVerificationModeComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [TwoFactorVerificationModeComponent]
        })
            .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(TwoFactorVerificationModeComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
