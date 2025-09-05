import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormGroupDirective, NgForm, ValidationErrors, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { AccountServiceProxy, ChangePasswordDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
export class FormGroupErrorStateMatcher implements ErrorStateMatcher {
    constructor(private formGroup: FormGroup) { }
    public isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
        return control && control.dirty && control.touched && this.formGroup && this.formGroup.errors && this.formGroup.errors.areEqual;
    }
}
@Component({
    selector: 'app-change-password',
    templateUrl: './change-password.component.html'
})
export class ChangePasswordComponent extends AppComponentBase implements OnInit, OnDestroy {
    subscriptions: Subscription[] = [];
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
    public constructor(
        injector: Injector,
        private userServiceProxy: UserServiceProxy,
        private accountServiceProxy: AccountServiceProxy,
        private router: Router
    ) {
        super(injector);
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    public ngOnInit() {
        this.isLoading = true;
        this.passwordsFormGroup = new FormGroup({
            'newPassword': new FormControl('', [
                Validators.required,
                Validators.pattern('(?=^.{8,}$)(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?!.*\\s)(?=.*[!@#\\$%\\^&\\*])[0-9a-zA-Z!@#$%^&*()]*$')]),
            'repeatNewPassword': new FormControl('', [Validators.required])
        }, ChangePasswordComponent.areEqual);
        this.parentFormGroup = new FormGroup({
            'currentPassword': new FormControl('', [Validators.required]),
            'passwords': this.passwordsFormGroup
        });
        this.equalMatcher = new FormGroupErrorStateMatcher(this.passwordsFormGroup);
        this.doneLoading();
    }
    public updatePassword(formValue: any) {
        const changePasswordDto = new ChangePasswordDto();
        changePasswordDto.currentPassword = formValue.currentPassword;
        changePasswordDto.newPassword = formValue.passwords.newPassword;
        this.isLoading = true;
        let subscription = this.accountServiceProxy.changePassword(changePasswordDto)
            .pipe(
                finalize(() => {
                    this.doneLoading();
                })
            )
            .subscribe(success => {
                if (success) {
                    abp.message.success('Password changed successfully', 'Success');
                    this.router.navigate(['/app/home']);
                }
            });
        this.subscriptions.push(subscription);
    }
    private doneLoading(): void {
        this.isLoading = false;
    }
}
//import { Component, Injector } from '@angular/core';
//import { Router } from '@angular/router';
//
//import { AppComponentBase } from '@shared/app-component-base';
//import { AbpValidationError } from '@shared/components/validation/abp-validation.api';
//import { ChangePasswordDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
//import { finalize } from 'rxjs/operators';
//@Component({
//    templateUrl: './change-password.component.html',
//})
//export class ChangePasswordComponent extends AppComponentBase {
//    saving = false;
//    changePasswordDto = new ChangePasswordDto();
//    newPasswordValidationErrors: Partial<AbpValidationError>[] = [
//        {
//            name: 'pattern',
//            localizationKey:
//                'PasswordsMustBeAtLeast8CharactersContainLowercaseUppercaseNumber',
//        },
//    ];
//    confirmNewPasswordValidationErrors: Partial<AbpValidationError>[] = [
//        {
//            name: 'validateEqual',
//            localizationKey: 'PasswordsDoNotMatch',
//        },
//    ];
//    constructor(
//        injector: Injector,
//        private userServiceProxy: UserServiceProxy,
//        private router: Router
//    ) {
//        super(injector);
//    }
//    changePassword() {
//        this.saving = true;
//        this.userServiceProxy
//            .changePassword(this.changePasswordDto)
//            .pipe(
//                finalize(() => {
//                    this.saving = false;
//                })
//            )
//            .subscribe((success) => {
//                if (success) {
//                    abp.message.success('Password changed successfully', 'Success');
//                    this.router.navigate(['/']);
//                }
//            });
//    }
//}
