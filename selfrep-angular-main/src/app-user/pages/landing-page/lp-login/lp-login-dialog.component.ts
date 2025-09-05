import { Component, ElementRef, Inject, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { AbpSessionService } from 'abp-ng2-module';
import { LoginService } from 'account/login/login.service';
import { Subscription } from 'rxjs';
import { LpRegisterDialogComponent } from '../lp-register/lp-register-dialog.component';

@Component({
  templateUrl: './lp-login-dialog.component.html',
  styleUrls: ['./lp-login-dialog.component.less']
})
export class LpLoginDialogComponent extends AppComponentBase
    implements OnInit, OnDestroy {
    subscriptions: Subscription[] = [];

    submitting = false;
    isSocialMediaEnabled = false;
    passwordPattern = '(?=^.{8,}$)(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?!.*\\s)(?=.*[!@#\\$%\\^&\\*])[0-9a-zA-Z!@#$%^&*()]*$';
    showPassword = false;

    @ViewChild('loginRefId', { static: true }) loginElement: ElementRef;

    constructor(
        injector: Injector,
        public loginService: LoginService,
        private _sessionService: AbpSessionService,
        private readonly _router: Router,
        private _dialogRef: MatDialogRef<LpLoginDialogComponent>,
        private _dialog: MatDialog,
        @Inject(MAT_DIALOG_DATA) public data: any
    ) {
        super(injector);
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    close(result: any): void {
        this._dialogRef.close(result);
    }

    openRegisterDialog(): void {
        /*if (this.data.openRegisterDialog) {
        this.data.openRegisterDialog();
        }*/

        let EndUserDialog;
    
        let dialogConfig = {
            panelClass: 'container',
            maxWidth: window.innerWidth < 768 ? '69vw' : '35vw',
            minHeight: '30vh',
            maxHeight: '100vh',
            position: {
                top: '15vh'
            },        
            disableClose: false,
            hasBackdrop: true          
        };
        EndUserDialog = this._dialog.open(LpRegisterDialogComponent, dialogConfig);
    }

    redirectAccountRecover(){
        this.close(null);
        this._router.navigateByUrl('account/recover');
    }

    get multiTenancySideIsTenant(): boolean {
        return this._sessionService.tenantId > 0;
    }

    get isSelfRegistrationAllowed(): boolean {
        return true;
    }

    login(): void {
        this.submitting = true;
        this.loginService.authenticate(() => (this.submitting = false));
    }

    externalLogin(): void {
        this.submitting = true;
        this.loginService.externalAuthenticate();
    }

    auth2: any;

    ngOnInit() {
        this.isSocialMediaEnabled = this.setting.get('App.SocialMediaAuth').toLowerCase() === 'true';
        this.loginService.twoFactorGlobally = this.setting.get('App.EnableTwoFactor').toLowerCase() === 'true';

        if (this.isSocialMediaEnabled) {
            this.googleSDK();
            this.fbLibrary();
        }
    }

    //GOOGLE
    prepareLoginButton() {

        // TODO:_review this nativeElement issue.

        //this.auth2.attachClickHandler(this.loginElement.nativeElement, {},
        //    (googleUser) => {

        //        let profile = googleUser.getBasicProfile();
        //        //console.log('Token || ' + googleUser.getAuthResponse().id_token);
        //        //console.log('ID: ' + profile.getId());
        //        //console.log('Name: ' + profile.getName());
        //        //console.log('Image URL: ' + profile.getImageUrl());
        //        //console.log('Email: ' + profile.getEmail());
        //        //console.log('Profile: ' + profile.getAuthResponse().getBasicProfile);
        //        //console.log('AuthCode: ' + googleUser.getAuthResponse().code);

        //        this.loginService.externalAuthenticateSocialModel.authProvider = 'Google';
        //        this.loginService.externalAuthenticateSocialModel.providerKey = profile.getId();//'111310776299404756243';
        //        this.loginService.externalAuthenticateSocialModel.displayName = profile.getName();
        //        this.loginService.externalAuthenticateSocialModel.accessToken = googleUser.getAuthResponse().id_token;
        //        this.loginService.externalAuthenticateSocialModel.name = profile.getName();
        //        this.loginService.externalAuthenticateSocialModel.surName = '';
        //        this.loginService.externalAuthenticateSocialModel.emailAddress = profile.getEmail();
        //        this.externalLogin();

        //    }, (error) => {
        //        //alert(JSON.stringify(error, undefined, 2));
        //    });

    }
    googleSDK() {

        window['googleSDKLoaded'] = () => {
            window['gapi'].load('auth2', () => {
                this.auth2 = window['gapi'].auth2.init({
                    client_id: '66393744824-jvf81eikr9863mv6ikmaja1tvjdvr4qd.apps.googleusercontent.com',
                    cookiepolicy: 'single_host_origin',
                    scope: 'profile email'
                });
                this.prepareLoginButton();
            });
        }

        (function (d, s, id) {
            var js, fjs = d.getElementsByTagName(s)[0];
            if (d.getElementById(id)) { return; }
            js = d.createElement(s); js.id = id;
            js.src = "https://apis.google.com/js/platform.js?onload=googleSDKLoaded";
            fjs.parentNode.insertBefore(js, fjs);
        }(document, 'script', 'google-jssdk'));

    }

    //FACEBOOK
    fbLibrary() {

        (window as any).fbAsyncInit = function () {
            window['FB'].init({
                appId: '1104110033271097',
                cookie: true,
                xfbml: true,
                version: 'v3.1'
            });
            window['FB'].AppEvents.logPageView();
        };

        (function (d, s, id) {
            var js, fjs = d.getElementsByTagName(s)[0];
            if (d.getElementById(id)) { return; }
            js = d.createElement(s); js.id = id;
            js.src = "https://connect.facebook.net/en_US/sdk.js";
            fjs.parentNode.insertBefore(js, fjs);
        }(document, 'script', 'facebook-jssdk'));

    }

    loginFB() {

        window['FB'].login((response) => {
            //console.log('login response',response);
            if (response.authResponse) {

                window['FB'].api('/me', {
                    fields: 'last_name, first_name, email'
                }, (userInfo) => {

                    this.loginService.externalAuthenticateSocialModel.authProvider = 'Facebook';
                    this.loginService.externalAuthenticateSocialModel.providerKey = userInfo.id; //'1104110033271097';
                    this.loginService.externalAuthenticateSocialModel.displayName = userInfo.first_name + ' ' + userInfo.last_name;
                    this.loginService.externalAuthenticateSocialModel.accessToken = response.authResponse.accessToken;
                    this.loginService.externalAuthenticateSocialModel.name = userInfo.first_name;
                    this.loginService.externalAuthenticateSocialModel.surName = userInfo.last_name;
                    this.loginService.externalAuthenticateSocialModel.emailAddress = userInfo.email;
                    this.externalLogin();
                });

            } else {
                abp.log.info('User login failed');
            }
        }, { scope: 'email' });
    }
}

