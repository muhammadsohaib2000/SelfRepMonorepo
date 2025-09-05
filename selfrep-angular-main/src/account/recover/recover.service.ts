import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { AppConsts } from '@shared/AppConsts';
import { API_BASE_URL, BasicResultModel, TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { LocalizationService, NotifyService } from 'abp-ng2-module';
import { finalize } from 'rxjs/operators';
import { RecoverModel } from './recoverModel';

@Injectable()
export class RecoverService {

    baseUrl: string;

    constructor(private http: HttpClient,
        private _tokenAuthService: TokenAuthServiceProxy,
        private _notify: NotifyService,
        private _localizationService: LocalizationService,
        @Inject(API_BASE_URL) baseUrl?: string) {
        this.baseUrl = baseUrl ? baseUrl : '';
    }
    localizationSourceName = AppConsts.localization.defaultLocalizationSourceName;
    recover(model: RecoverModel, finallyCallback?: () => void) {
        finallyCallback = finallyCallback || (() => { });
        this._tokenAuthService
            .sendEmailRecoveryPassword(model)
            .pipe(finalize(() => { finallyCallback(); }))
            .subscribe((result: BasicResultModel) => {
                const message = this._localizationService.localize(result.message, this.localizationSourceName);
                if (result.success) {
                    this._notify.success(message);
                } else {
                    abp.message.error(message);
                }
            });
    }
}
