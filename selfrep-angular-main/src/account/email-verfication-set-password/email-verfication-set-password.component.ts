import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormGroupDirective, NgForm, ValidationErrors, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConsts } from '@shared/AppConsts';
import { AccountServiceProxy, ResetPasswordViewModel, TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppSessionService } from '@shared/session/app-session.service';
import { LoginService } from 'account/login/login.service';
import { Subscription } from 'rxjs';
import { AppComponentBase } from '../../shared/app-component-base';
export class FormGroupErrorStateMatcher implements ErrorStateMatcher {
    constructor(private formGroup: FormGroup) { }
    public isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
        return control && control.dirty && control.touched && this.formGroup && this.formGroup.errors && this.formGroup.errors.areEqual;
    }
}
@Component({
    selector: 'app-email-verfication-set-password',
    templateUrl: './email-verfication-set-password.component.html',
    styleUrls: ['./email-verfication-set-password.component.less']
})
export class EmailVerficationSetPasswordComponent extends AppComponentBase implements OnInit, OnDestroy {
    private static areEqual(c: AbstractControl): ValidationErrors | null {
        const keys: string[] = Object.keys(c.value);
        for (const i in keys) {
            if (i !== '0' && c.value[keys[+i - 1]] !== c.value[keys[i]]) {
                return { areEqual: true };
            }
        }
    }
    public parentFormGroup: FormGroup;
    public passwordsFormGroup: FormGroup;
    public isLoading: boolean;
    public equalMatcher: FormGroupErrorStateMatcher;
    localizationSourceName = AppConsts.localization.defaultLocalizationSourceName;
    tenantId: number;
    userId: number;
    verifyToken: string;
    resetToken: string;
    resultMessage: string = '';
    title: string = this.l('EmailNotVerified');
    success: boolean;
    subscriptions: Subscription[] = [];
    constructor(
        injector: Injector,
        public _loginService: LoginService,
        public _accountService: AccountServiceProxy,
        public _authService: TokenAuthServiceProxy,
        private _activatedRoute: ActivatedRoute,
        private _session: AppSessionService,
        private router: Router
    ) {
        super(injector);
    }
    ngOnInit() {
        // verify
        let subscription = this._activatedRoute.queryParams.subscribe(params => {
            // capture params
            this.userId = params.userId;
            this.verifyToken = params.token;
            // verify and show result
            let subscription2 = this._loginService.verifyAccount(this.userId, this.verifyToken).subscribe((value) => {
                this.success = value.success;
                this.title = value.success ? this.l('WelcometoSelfRep') : this.l('EmailNotVerified');
                this.resultMessage = this.l(value.message);
            });
            this.subscriptions.push(subscription2);
        });
        this.subscriptions.push(subscription);
        // load form
        this.isLoading = true;
        this.passwordsFormGroup = new FormGroup({
            'newPassword': new FormControl('', [
                Validators.required,
                Validators.pattern('(?=^.{8,}$)(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?!.*\\s)(?=.*[!@#\\$%\\^&\\*])[0-9a-zA-Z!@#$%^&*()]*$')]),
            'repeatNewPassword': new FormControl('', [Validators.required])
        }, EmailVerficationSetPasswordComponent.areEqual);
        this.parentFormGroup = new FormGroup({
            'passwords': this.passwordsFormGroup
        });
        this.equalMatcher = new FormGroupErrorStateMatcher(this.passwordsFormGroup);
        this.doneLoading();
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    goToHome() {
        const isHome = this._session.userId === this.userId;
        location.href = AppConsts.appBaseUrl;
    }
    public updatePassword(formValue: any) {
        const recoveryModel = new ResetPasswordViewModel(
            {
                userId: this.userId,
                token: this.verifyToken,
                newPassword: formValue.passwords.newPassword
            }
        );
        // set new password, recover method.
        this.isLoading = true;
        let subscription = this._authService.resetPasswordWithVerify(recoveryModel).subscribe((result) => {
            if (result.success) {
                abp.notify.success( this.l('ResetPasswordSuccess'), 'Success');
                this.isLoading = false;
                // end navigate to login
                this.router.navigate(['/']);
            }
        });
        this.subscriptions.push(subscription);
    }
    private doneLoading(): void {
        this.isLoading = false;
    }
}
