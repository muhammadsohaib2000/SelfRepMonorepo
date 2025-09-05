import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AccountComponent } from './account.component';
import { EmailVerficationSetPasswordComponent } from './email-verfication-set-password/email-verfication-set-password.component';
import { EmailVerficationComponent } from './email-verification/email-verfication.component';
import { LoginRouteGuard } from './login-route-guard';
import { LoginComponent } from './login/login.component';
import { RecoverComponent } from './recover/recover.component';
import { RecoveryResetPasswordComponent } from './recovery-reset-password/recovery-reset-password.component';
import { CodeVerificationComponent } from './two-factor/code-verification/code-verification.component';
import { TwoFactorVerificationModeComponent } from './two-factor/verification-mode/two-factor-verification-mode.component';
import {RegisterComponent} from "./register/register.component";
import { RegisterPaidComponent } from './register-paid/register-paid.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: AccountComponent,
                children: [
                    { path: 'login', component: LoginComponent, canActivate: [LoginRouteGuard] },
                    { path: 'register', component: RegisterComponent },
                    { path: 'recover', component: RecoverComponent },
                    { path: 'reset', component: RecoveryResetPasswordComponent },
                    { path: 'verify', component: EmailVerficationComponent },
                    { path: 'verifySetPassword', component: EmailVerficationSetPasswordComponent },
                    { path: 'two-factor/verification-mode', component: TwoFactorVerificationModeComponent },
                    { path: 'two-factor/code-verification', component: CodeVerificationComponent },
                    { path: 'register/paid', component: RegisterPaidComponent }
                ]
            }
        ])
    ],
    exports: [
        RouterModule
    ]
})
export class AccountRoutingModule { }
