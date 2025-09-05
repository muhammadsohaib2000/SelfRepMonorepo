import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { AppConsts } from '@shared/AppConsts';
import { UrlHelper } from '@shared/helpers/UrlHelper';
import { AccountServiceProxy, AuthenticateModel, AuthenticateResultModel, ExternalAuthenticateResultModel, ExternalAuthenticateSocialModel, SubscriptionServiceProxy, TokenAuthServiceProxy, TwoFactorCodeModel } from '@shared/service-proxies/service-proxies';
import { LocalizationService, LogService, NotifyService, TokenService, UtilsService } from 'abp-ng2-module';
import { TwoFactorMethod } from 'account/two-factor/verification-mode/TwoFactorMethod';
import { finalize } from 'rxjs/operators';

@Injectable()
export class LoginService {

    static readonly twoFactorRememberClientTokenName = 'TwoFactorRememberClientToken';
    localizationSourceName = AppConsts.localization.defaultLocalizationSourceName;

    authenticateModel: AuthenticateModel;
    authenticateResult: AuthenticateResultModel;

    externalAuthenticateSocialModel: ExternalAuthenticateSocialModel;
    externalAuthenticateSocialResult: ExternalAuthenticateResultModel;

    rememberMe: boolean;
    twoFactorMethod: TwoFactorMethod;
    twoFactorGlobally: boolean;

    constructor(
        private _tokenAuthService: TokenAuthServiceProxy,
        private _router: Router,
        private _utilsService: UtilsService,
        private _tokenService: TokenService,
        private _logService: LogService,
        private _notify: NotifyService,
        private _localizationService: LocalizationService,
        private _subscriptionService: SubscriptionServiceProxy,
        private _accountService: AccountServiceProxy
    ) {
        this.clear();
    }

    prepareTwoFactorMethod(finallyCallback?: () => void) {
        switch (this.twoFactorMethod) {
            case TwoFactorMethod.Email:
                this.SendVerificationCodeByMail(finallyCallback);
                break;
            default:
                finallyCallback();
                const message = this._localizationService.localize('FeatureNotImplemented', this.localizationSourceName);
                abp.message.error(message);
                break;
        }
    }

    SendVerificationCodeByMail(finallyCallback?: () => void) {
        finallyCallback = finallyCallback || (() => { });

        this._tokenAuthService
            .sendEmailVerificationCode()
            .pipe(finalize(() => { finallyCallback(); }))
            .subscribe(() => {
                const message = this._localizationService.localize('EmailSentSuccessfully', this.localizationSourceName);
                this._notify.success(message);
                this._router.navigate(['account/two-factor/code-verification']);
            });
    }

    authenticate(finallyCallback?: () => void): void {
        finallyCallback = finallyCallback || (() => { });

        this._tokenAuthService
            .authenticate(this.authenticateModel)
            .pipe(finalize(() => { finallyCallback(); }))
            .subscribe((result: AuthenticateResultModel) => {
                this.processAuthenticateResult(result);
            });
    }

    verifyTwoFactorCode(securityCode: string, finallyCallback?: () => void) {
        finallyCallback = finallyCallback || (() => { });

        const model = new TwoFactorCodeModel();
        model.code = securityCode;
        this._tokenAuthService
            .verifyTwoFactorCode(model)
            .pipe(finalize(() => { finallyCallback(); }))
            .subscribe(() => {
                this.navigateToHome();
            });
    }

    verifyAccount(userId: number, token: string) {
        return this._tokenAuthService.verifyAccount(userId, token);
    }

    externalAuthenticate(finallyCallback?: () => void): void {
        finallyCallback = finallyCallback || (() => { });

        this._tokenAuthService
            .externalAuthenticateSocial(this.externalAuthenticateSocialModel)
            .pipe(finalize(() => { finallyCallback(); }))
            .subscribe((result: ExternalAuthenticateResultModel) => {
                this.processExternalAuthenticateSocialResult(result);
            });
    }

    private processAuthenticateResult(authenticateResult: AuthenticateResultModel) {
        this.authenticateResult = authenticateResult;

        if (authenticateResult.accessToken) {
            // Successfully logged in
            this.login(
                authenticateResult.accessToken,
                authenticateResult.encryptedAccessToken,
                authenticateResult.expireInSeconds,
                this.rememberMe);

        } else {
            // Unexpected result!
            const message = this._localizationService.localize('UnexpectedAuthenticateResult', this.localizationSourceName);
            this._logService.warn(message);
            this._router.navigate(['account/login']);
        }
    }

    private login(accessToken: string, encryptedAccessToken: string, expireInSeconds: number, rememberMe?: boolean): void {

        const tokenExpireDate = rememberMe ? (new Date(new Date().getTime() + 1000 * expireInSeconds)) : undefined;

        this._tokenService.setToken(
            accessToken,
            tokenExpireDate
        );

        this._utilsService.setCookieValue(
            AppConsts.authorization.encryptedAuthTokenName,
            encryptedAccessToken,
            tokenExpireDate,
            abp.appPath
        );

        this._tokenAuthService
            .isTwoFactorEnabled()
            .subscribe((result: boolean) => {
                this.manageRedirect(result || this.twoFactorGlobally);
            });
    }

    private manageRedirect(isTwoFactorAuthenticationEnabled: boolean) {
        if (isTwoFactorAuthenticationEnabled) {
            this._router.navigate(['account/two-factor/verification-mode']).then();
        } else {
            this.navigateToHome();
        }
    }

    private navigateToHome() {  
        /*
        let initialUrl = UrlHelper.initialUrl;
        if (!UrlHelper.initialUrl.includes("/app")){
            initialUrl += "/app";
        }
        //let initialUrl = UrlHelper.initialUrl + '/app';
        alert(initialUrl);
        console.log(initialUrl);
        if (initialUrl.indexOf('/login') > 0 || initialUrl.indexOf('/reset') > 0 || initialUrl.indexOf('/verify') > 0) {
            initialUrl = AppConsts.appBaseUrl;
            console.log(initialUrl);
        }
        console.log('GO HOME!', initialUrl)*/
        let initialUrl = UrlHelper.initialUrl;
        if (initialUrl.indexOf('/login') > 0 || initialUrl.indexOf('/reset') > 0 || initialUrl.indexOf('/verify') > 0) {
            initialUrl = AppConsts.appBaseUrl;
        }

        this._subscriptionService
            .getLastUserSubscription()
            .subscribe( (response) => {
                if (response.type == "Unsubscribed") {
                    this._accountService.currentIsInRole("Super Admin").subscribe((superAdmin) => {
                        this._accountService.currentIsInRole("Admin").subscribe((Admin) => {      
                          if (superAdmin || Admin) {
                            window.location.href = AppConsts.appBaseUrl + "/app/home";
                            return;
                          }
                          else {
                            window.location.href = AppConsts.appBaseUrl + "/app/payment-subscription";
                          }                          
                       });       
                      });                    
                } else {
                    window.location.href = AppConsts.appBaseUrl + "/app/home";
                } 
            });
    }

    private clear(): void {
        this.authenticateModel = new AuthenticateModel();
        this.authenticateModel.rememberClient = false;
        this.authenticateResult = null;

        this.externalAuthenticateSocialModel = new ExternalAuthenticateSocialModel();
        this.externalAuthenticateSocialResult = null;

        this.rememberMe = false;
    }
    private processExternalAuthenticateSocialResult(externalAuthenticateSocialResult: ExternalAuthenticateResultModel) {
        this.externalAuthenticateSocialResult = externalAuthenticateSocialResult;

        if (externalAuthenticateSocialResult.accessToken) {
            // Successfully logged in
            this.login(
                externalAuthenticateSocialResult.accessToken,
                externalAuthenticateSocialResult.encryptedAccessToken,
                externalAuthenticateSocialResult.expireInSeconds,
                this.rememberMe);

        } else {
            // Unexpected result!

            this._logService.warn('Unexpected authenticateResult!');
            this._router.navigate(['account/login']);
        }
    }
}
