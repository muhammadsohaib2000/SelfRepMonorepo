import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { ConfigurationServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { TenantChangeDialogComponent } from './tenant-change-dialog.component';

@Component({
    selector: 'tenant-change',
    templateUrl: './tenant-change.component.html'
})
export class TenantChangeComponent extends AppComponentBase implements OnInit, OnDestroy {
    tenantId: number;
    tenancyName = '';
    name = '';
    showTentants = false;
    subscriptions: Subscription[] = [];

    constructor(injector: Injector,
        private _dialog: MatDialog,
        private _configurationService: ConfigurationServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        const subscription1 = this._configurationService.getShowTentant().subscribe((result: boolean) => {
            this.showTentants = result;         
        });
        this.subscriptions.push(subscription1);

        if (this.appSession.tenant) {
            this.tenancyName = this.appSession.tenant.tenancyName;
            this.name = this.appSession.tenant.name;
        }
    }

    get isMultiTenancyEnabled(): boolean {
        return abp.multiTenancy.isEnabled;
    }

    showChangeModal(): void {
        this._dialog.open(TenantChangeDialogComponent, {
            width: '500px',
            height: '240px',
            position: {
                top: '50px'
            }
        });
    }

    ngOnDestroy() {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
}
