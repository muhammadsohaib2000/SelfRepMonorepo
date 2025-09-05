import { Component, Injector } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { LoginService } from 'account/login/login.service';
@Component({
    selector: 'app-two-factor-verification-mode',
    templateUrl: './two-factor-verification-mode.component.html',
    styleUrls: ['./two-factor-verification-mode.component.less']
})
export class TwoFactorVerificationModeComponent extends AppComponentBase {
    submitting = false;
    constructor(
        injector: Injector,
        private route: ActivatedRoute,
        public loginService: LoginService
    ) {
        super(injector);
    }
    prepareTwoFactorMethod(): void {
        this.submitting = true;
        this.loginService.prepareTwoFactorMethod(() => (this.submitting = false));
    }
}
