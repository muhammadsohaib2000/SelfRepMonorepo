import { Component, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { AbpSessionService } from 'abp-ng2-module';
import { RecoverService } from './recover.service';
import { RecoverModel } from './recoverModel';
@Component({
    templateUrl: './recover.component.html',
    styleUrls: ['./recover.component.less'],
    providers: [RecoverService]
})
export class RecoverComponent extends AppComponentBase {
    submitting = false;
    recoverModel: RecoverModel;
    public isLoading: boolean;
    constructor(
        injector: Injector,
        private router: Router,
        public recoverService: RecoverService,
        private _sessionService: AbpSessionService,
        private _router: Router,
    ) {
        super(injector);
        this.recoverModel = new RecoverModel();
    }
    get multiTenancySideIsTeanant(): boolean {
        return this._sessionService.tenantId > 0;
    }
    get isSelfRegistrationAllowed(): boolean {
        if (!this._sessionService.tenantId) {
            return false;
        }
        return true;
    }
    recover(): void {
        this.isLoading = true;
        this.recoverService.recover(this.recoverModel,
            () => {
                this.isLoading = false;
                this.router.navigate(['/']).then(() => {
                    $('body').removeClass('login-page');
                });
            });
    }

    goToLogin() : void {        
        this._router.navigate(['/']).then(() => {
            $('body').removeClass('login-page');
        });  
    }
}
