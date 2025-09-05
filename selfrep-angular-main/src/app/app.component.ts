import { BreakpointObserver } from '@angular/cdk/layout';
import { AfterViewInit, Component, HostBinding, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { AppComponentBase } from '@shared/app-component-base';
import { NotificationService } from '@shared/services/notification.service';
import { SignalRAspNetCoreHelper } from '@shared/helpers/SignalRAspNetCoreHelper';
import { Subscription } from 'rxjs';
import { IconService } from '@shared/services/icon.service';
import { SidebarService} from './layout/service/sidebar.service';
@Component({
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.less']
})
export class AppComponent extends AppComponentBase implements OnInit, AfterViewInit, OnDestroy {
    @ViewChild('leftsidebar', { static: true }) sidenav: MatSidenav;
    subscriptions: Subscription[] = [];
    @HostBinding('class') className = '';
    constructor(
        injector: Injector,
        private _iconService: IconService,
        private _observer: BreakpointObserver,
        private sidebarService: SidebarService,
        private _notificationService: NotificationService,
    ) {
        super(injector);
        //
        // icons service
        //
        this._iconService.registerIcons();
    }
    ngOnInit(): void {
        this.className = this.setting.get('App.MaterialTheme');
        const selectedThemeCssClass = this.setting.get('App.UiTheme');
        $('body').addClass('theme-' + selectedThemeCssClass);
        SignalRAspNetCoreHelper.initSignalR();
        this._notificationService.initialize();       

        abp.event.on('abp.notifications.received', userNotification => {
            abp.notifications.showUiNotifyForUserNotification(userNotification);
            // Desktop notification
            Push.create('AbpZeroTemplate', {
                body: userNotification.notification.data.message,
                icon: abp.appPath + 'assets/app-logo-small.png',
                timeout: 6000,
                onClick: function () {
                    window.focus();
                    this.close();
                }
            });
        });
        let subscription = this._observer.observe(['(max-width: 992px)']).subscribe((res) => {
            this.sidenav.autoFocus = false;
            if (res.matches) {
                this.sidenav.mode = 'over';
                this.sidenav.close();
            } else {
                this.sidenav.mode = 'side';
                this.sidenav.open();
            }
        });
        this.subscriptions.push(subscription);
        abp.multiTenancy.setTenantIdCookie(1); // Set tenant 1 as default
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    ngAfterViewInit(): void {
        this.addSlimScroll();
        this.sidebarService.setSidenav(this.sidenav);
    }
    onResize(event) {
        this.addSlimScroll();
    }
    addSlimScroll() {
        const configs = $.AdminBSB.options.leftSideBar;
        const height = ($(window).height() - ($('.legal').outerHeight() + $('.user-info').outerHeight() + $('.navbar').innerHeight()));
        const $el = $('.mat-nav-list');
        $el.slimScroll({
            height: height + 'px',
            color: configs.scrollColor,
            size: configs.scrollWidth,
            alwaysVisible: configs.scrollAlwaysVisible,
            borderRadius: configs.scrollBorderRadius,
            railBorderRadius: configs.scrollRailBorderRadius
        });
    }
}
