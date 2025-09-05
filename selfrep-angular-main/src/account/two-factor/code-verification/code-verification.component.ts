import { Component, Injector } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { LoginService } from 'account/login/login.service';
@Component({
    selector: 'app-code-verification',
    templateUrl: './code-verification.component.html',
    styleUrls: ['./code-verification.component.less']
})
export class CodeVerificationComponent extends AppComponentBase {
    submitting = false;
    securityCode: string;
    constructor(
        injector: Injector,
        private route: ActivatedRoute,
        public loginService: LoginService
    ) {
        super(injector);
    }
    verifyTwoFactorCode(): void {
        this.submitting = true;
        this.loginService.verifyTwoFactorCode(this.securityCode, () => (this.submitting = false));
    }
}
