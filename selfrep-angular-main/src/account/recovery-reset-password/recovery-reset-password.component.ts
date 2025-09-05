import { Component, Injector, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormGroupDirective, NgForm, ValidationErrors, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { AppConsts } from '@shared/AppConsts';
import {
    BasicResultModel,
    ResetPasswordViewModel,
    TokenAuthServiceProxy,
    UserServiceProxy
} from '@shared/service-proxies/service-proxies';
import { RecoverResetPasswordService } from './recovery-reset-password.service';
import {finalize} from 'rxjs/operators';
import {LocalizationService} from 'abp-ng2-module';
export class FormGroupErrorStateMatcher implements ErrorStateMatcher {
    constructor(private formGroup: FormGroup) { }
    public isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
        return control && control.dirty && control.touched && this.formGroup && this.formGroup.errors && this.formGroup.errors.areEqual;
    }
}
@Component({
    templateUrl: './recovery-reset-password.component.html',
    styleUrls: ['./recovery-reset-password.component.less'],
    providers: [RecoverResetPasswordService]
})
export class RecoveryResetPasswordComponent extends AppComponentBase implements OnInit {
    private static areEqual(c: AbstractControl): ValidationErrors | null {
        const keys: string[] = Object.keys(c.value);
        for (const i in keys) {
            if (i !== '0' && c.value[keys[+i - 1]] !== c.value[keys[i]]) {
                return { areEqual: true };
            }
        }
    }
    localizationSourceName = AppConsts.localization.defaultLocalizationSourceName;
    tenantId: number;
    public parentFormGroup: FormGroup;
    public passwordsFormGroup: FormGroup;
    public isLoading: boolean;
    public equalMatcher: FormGroupErrorStateMatcher;
    public constructor(
        injector: Injector,
        private userServiceProxy: UserServiceProxy,
        private router: Router,
        private activatedRoute: ActivatedRoute,
        private recoveryResetPasswordService: RecoverResetPasswordService,
        private _tokenAuthService: TokenAuthServiceProxy,
        private _localizationService: LocalizationService
    ) {
        super(injector);
    }
    public ngOnInit() {
        this.activatedRoute.queryParams.subscribe(params => {
            // capture params
            this.tenantId = params.tenantId;
            // prepare correct tenant
            if (this.tenantId > 0) {
                abp.multiTenancy.setTenantIdCookie(this.tenantId);
            }
        });
        // load form
        this.isLoading = true;
        this.passwordsFormGroup = new FormGroup({
            'newPassword': new FormControl('', [
                Validators.required,
                Validators.pattern('(?=^.{8,}$)(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?!.*\\s)(?=.*[!@#\\$%\\^&\\*])[0-9a-zA-Z!@#$%^&*]*$')]),
            'repeatNewPassword': new FormControl('', [Validators.required])
        }, RecoveryResetPasswordComponent.areEqual);
        this.parentFormGroup = new FormGroup({
            'passwords': this.passwordsFormGroup
        });
        this.equalMatcher = new FormGroupErrorStateMatcher(this.passwordsFormGroup);
        this.doneLoading();
    }
    public updatePassword(formValue: any) {
        this.activatedRoute.queryParams.subscribe(params => {
            // capture params
            const recoveryModel = new ResetPasswordViewModel(
                {
                    userId: params.userId,
                    token: params.token,
                    newPassword: formValue.passwords.newPassword
                }
            );
            // recover pswd
            this.isLoading = true;
            this.recoveryResetPasswordService.recover(recoveryModel, () => {
                this.doneLoading();
            });
        });
    }
    private doneLoading(): void {
        this.isLoading = false;
    }
}
