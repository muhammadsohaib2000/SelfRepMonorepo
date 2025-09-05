import {HttpClient} from '@angular/common/http';
import {Inject, Injectable} from '@angular/core';
import {AppConsts} from '@shared/AppConsts';
import {
    API_BASE_URL,
    BasicResultModel,
    ResetPasswordViewModel,
    TokenAuthServiceProxy
} from '@shared/service-proxies/service-proxies';
import {LocalizationService, NotifyService} from 'abp-ng2-module';
import {finalize} from 'rxjs/operators';
import {Router} from '@angular/router';


@Injectable()
export class RecoverResetPasswordService {

    baseUrl: string;

    localizationSourceName = AppConsts.localization.defaultLocalizationSourceName;

    constructor(private router: Router, private http: HttpClient, private _tokenAuthService: TokenAuthServiceProxy, private _notify: NotifyService,
                private _localizationService: LocalizationService, @Inject(API_BASE_URL) baseUrl?: string) {
        this.baseUrl = baseUrl ? baseUrl : '';
    }

    recover(model: ResetPasswordViewModel, finallyCallback?: () => void) {
        return this._tokenAuthService
            .resetPassword(model)
            .pipe(finalize(() => {
                finallyCallback();
            }))
            .subscribe((result: BasicResultModel) => {
                const message = this._localizationService.localize(result.message, this.localizationSourceName);
                if (result.success) {
                    this._notify.success(message);
                    this.router.navigate(['/']).then(() => {
                        $('body').removeClass('login-page');
                    });
                } else {
                    abp.message.error(message);
                }
            });
    }
}
