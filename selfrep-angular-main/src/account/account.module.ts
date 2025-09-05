import { CommonModule } from '@angular/common';
import { HttpClientJsonpModule, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { SharedModule } from '@shared/shared.module';
import { AbpModule } from 'abp-ng2-module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { AccountRoutingModule } from './account-routing.module';
import { AccountComponent } from './account.component';
import { EmailVerficationComponent } from './email-verification/email-verfication.component';
//import { AccountFooterComponent } from './layout/account-footer.component';
//import { AccountHeaderComponent } from './layout/account-header.component';
import { AccountLanguagesComponent } from './layout/account-languages.component';
import { LoginComponent } from './login/login.component';
import { LoginService } from './login/login.service';
import { LoginRouteGuard } from './login-route-guard';
import { RecoverComponent } from './recover/recover.component';
import { RecoveryResetPasswordComponent } from './recovery-reset-password/recovery-reset-password.component';
import { RegisterComponent } from './register/register.component';
import { TenantChangeDialogComponent } from './tenant/tenant-change-dialog.component';
// tenants
import { TenantChangeComponent } from './tenant/tenant-change.component';
import { CodeVerificationComponent } from './two-factor/code-verification/code-verification.component';
import { TwoFactorVerificationModeComponent } from './two-factor/verification-mode/two-factor-verification-mode.component';
import { EmailVerficationSetPasswordComponent } from './email-verfication-set-password/email-verfication-set-password.component';
// register paid
import { RegisterPaidComponent } from './register-paid/register-paid.component';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        HttpClientModule,
        HttpClientJsonpModule,
        AbpModule,
        SharedModule,
        //AccountHeaderComponent,
        //AccountFooterComponent,
        ServiceProxyModule,
        AccountRoutingModule,
        ModalModule.forRoot(),
        ReactiveFormsModule
    ],
    declarations: [
        AccountComponent,
        LoginComponent,
        RegisterComponent,
        AccountLanguagesComponent,
        RecoverComponent,
        TwoFactorVerificationModeComponent,
        CodeVerificationComponent,
        // tenant
        TenantChangeComponent,
        TenantChangeDialogComponent,
        RecoveryResetPasswordComponent,
        EmailVerficationComponent,
        EmailVerficationSetPasswordComponent,
        // register paid
        RegisterPaidComponent,
    ],
    providers: [
        LoginService,
        LoginRouteGuard
    ]
})
export class AccountModule {
}
