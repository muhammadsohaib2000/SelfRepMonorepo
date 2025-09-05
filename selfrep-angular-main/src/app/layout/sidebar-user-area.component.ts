import { Component, OnInit, Injector, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/app-component-base';
import { AppAuthService } from '@shared/auth/app-auth.service';
import { UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';

@Component({
    templateUrl: './sidebar-user-area.component.html',
    selector: 'sidebar-user-area',
    styleUrls: ['./sidebar-user-area.component.css'],
    encapsulation: ViewEncapsulation.None
})
export class SideBarUserAreaComponent extends AppComponentBase implements OnInit {

    logo: SafeUrl = '';
    constructor(
        injector: Injector,
        private _domSanitizer: DomSanitizer
    ) {
        super(injector);
    }

    ngOnInit() {
        this.logo = this._domSanitizer.bypassSecurityTrustUrl(this.setting.get('App.Logo'));

    }
}
