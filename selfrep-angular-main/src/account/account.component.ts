import { Component, Injector, OnInit, ViewContainerRef, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/app-component-base';
import { LoginService } from './login/login.service';

@Component({
    templateUrl: './account.component.html',
    styleUrls: [
        './account.component.less'
    ],
    encapsulation: ViewEncapsulation.None
})
export class AccountComponent extends AppComponentBase implements OnInit {

    versionText: string;
    currentYear: number;

    private viewContainerRef: ViewContainerRef;

    public constructor(
        injector: Injector,

        private _loginService: LoginService
    ) {
        super(injector);

        this.currentYear = new Date().getFullYear();
        this.versionText = this.appSession.application.version + ' [' + this.appSession.application.releaseDate.format('YYYYDDMM') + ']';
    }

    showTenantChange(): boolean {
        return abp.multiTenancy.isEnabled;
    }

    ngOnInit(): void {
        abp.multiTenancy.setTenantIdCookie(1); // Set tenant 1 as default
        const selectedThemeCssClass = this.setting.get('App.UiTheme');
        $('body').addClass('theme-' + selectedThemeCssClass);

        const theme = $('body').attr('class');
        const themeColorName = theme.substring(theme.indexOf('-') + 1, theme.length);
        $('body').css('background-color', $.AdminBSB.options.colors[themeColorName]);
        $('.login-bg-color').css('color', $.AdminBSB.options.colors[themeColorName]);

        $('body').addClass('login-page');

    }
}
