import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {AppUserComponent} from './app-user.component';
import {AppUserRoutingModule} from "./app-user-routing.module";
import { LandingPageComponent } from './pages/landing-page/landing-page.component';
import { LpNavbarComponent } from './pages/landing-page/lp-navbar/lp-navbar.component';
import { LpShowcaseComponent } from './pages/landing-page/lp-showcase/lp-showcase.component';
import { LpProblemComponent } from './pages/landing-page/lp-problem/lp-problem.component';
import { LpPricingComponent } from './pages/landing-page/lp-pricing/lp-pricing.component';
import { LpStepsComponent } from './pages/landing-page/lp-steps/lp-steps.component';
import { LpOptionsComponent } from './pages/landing-page/lp-options/lp-options.component';
import { LpContactComponent } from './pages/landing-page/lp-contact/lp-contact.component';
import { LpFooterComponent } from './pages/landing-page/lp-footer/lp-footer.component';
import { LpSupportVideosComponent } from './pages/landing-page/lp-support-videos/lp-support-videos.component';
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatInputModule} from "@angular/material/input";
import { LpLoginDialogComponent } from './pages/landing-page/lp-login/lp-login-dialog.component';
import { LpRegisterDialogComponent } from './pages/landing-page/lp-register/lp-register-dialog.component';
import { HttpClientJsonpModule, HttpClientModule } from '@angular/common/http';
import { AbpModule } from 'abp-ng2-module';
import { SharedModule } from '@shared/shared.module';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { LoginService } from 'account/login/login.service';
import { LpEndUserDialogComponent } from './pages/lp-end-user/lp-end-user-dialog.component';


@NgModule({
    declarations: [
        AppUserComponent,
        LandingPageComponent,
        LpNavbarComponent,
        LpShowcaseComponent,
        LpProblemComponent,
        LpPricingComponent,
        LpStepsComponent,
        LpOptionsComponent,
        LpContactComponent,
        LpFooterComponent,
        LpSupportVideosComponent,
        LpLoginDialogComponent,
        LpRegisterDialogComponent,
        LpEndUserDialogComponent,
    ],
    imports: [
        CommonModule,
        FormsModule,
        HttpClientModule,
        HttpClientJsonpModule,
        AbpModule,
        SharedModule,
        ServiceProxyModule,
        ModalModule.forRoot(),
        ReactiveFormsModule,
        ReactiveFormsModule,
        MatFormFieldModule,
        MatInputModule,
        AppUserRoutingModule,
    ],
    bootstrap: [
        AppUserComponent
    ],
    providers: [
        LoginService,
    ]
})
export class AppUserModule {
}
