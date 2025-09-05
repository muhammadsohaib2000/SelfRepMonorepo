import { Component, Injector, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { AppConsts } from '@shared/AppConsts';
import { AppSessionService } from '@shared/session/app-session.service';
import { LoginService } from 'account/login/login.service';

@Component({
    selector: 'app-email-verfication',
    templateUrl: './email-verfication.component.html',
    styleUrls: ['./email-verfication.component.less']
})
export class EmailVerficationComponent extends AppComponentBase implements OnInit {
    userId: number;
    token: string;
    resultMessage: string;
    title: string;
    success: boolean;
    btnName: string;

    constructor(
        injector: Injector,
        private _activatedRout: ActivatedRoute,
        public loginService: LoginService,
        private _session: AppSessionService
    ) {
        super(injector);
    }

    ngOnInit() {
        this._activatedRout.queryParams.subscribe(params => {
            // capture params
            this.userId = params.userId;
            this.token = params.token;
            // verify and show result
            this.loginService.verifyAccount(this.userId, this.token).subscribe((value) => {
                this.success = value.success;
                this.title = (value.success ? this.l('WelcometoSelfRep') : this.l('EmailNotVerified'));
                this.resultMessage = this.l(value.message);
                this.btnName = this._session.userId === this.userId ? 'Home' : 'Login';
            });
        });
    }

    goToHome() {
        const isHome = this._session.userId === this.userId;
        location.href = AppConsts.appBaseUrl;
    }
}
