import { Component, Injector, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewEncapsulation } from '@angular/core';
import { MatSidenav } from '@angular/material/sidenav';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { AppAuthService } from '@shared/auth/app-auth.service';
import { PagedRequestDto } from '@shared/paged-listing-component-base';
import { AccountServiceProxy, ChangeUserLanguageDto, ChatMessageServiceProxy, ConfigurationServiceProxy, SessionServiceProxy, SubscriptionRangeDto, SubscriptionServiceProxy, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { NotificationService } from '@shared/services/notification.service';
import * as dayjs from 'dayjs';
import * as _ from 'lodash';
import { forkJoin, Subscription } from 'rxjs';
import {SidebarService} from './service/sidebar.service';

class PagedUsersRequestDto extends PagedRequestDto {
    keyword: string;
    isActive: boolean | null;
}
@Component({
    selector: 'top-bar',
    templateUrl: './topbar.component.html',
    styleUrls: ['./topbar.component.less'],
    encapsulation: ViewEncapsulation.None
})
export class TopBarComponent extends AppComponentBase implements OnInit, OnChanges, OnDestroy {
    @Input() sidenav: MatSidenav = null;
    _sidenav: MatSidenav = null;
    keyword = '';
    logo: SafeUrl = '';
    userImage = '';
    userImageFileName = '';
    shownLoginName: string;
    languages: abp.localization.ILanguageInfo[];
    currentLanguage: abp.localization.ILanguageInfo;
    appLogo = '';
    appLogoName = '';
    subscriptions: Subscription[] = [];
    isAdmin: boolean = true;
    rolesLoaded: boolean = false;
    userId: number = 0;

    isUser: boolean = false;
    isUserSubscribed: boolean = false;
    userSubscription: SubscriptionRangeDto;

    public notifyNumber: number = 0;

    constructor(
        injector: Injector,
        private _userService: UserServiceProxy,
        private _settings: ConfigurationServiceProxy,
        private router: Router,
        private _sanitizer: DomSanitizer,
        private _authService: AppAuthService,
        private _sidebarService: SidebarService,
        private _sessionService: SessionServiceProxy,
        private _notificationService: NotificationService,
        private _chatMessagesService: ChatMessageServiceProxy,
        private _subscriptionService: SubscriptionServiceProxy,
        private _accountService: AccountServiceProxy,
    ) {
        super(injector);
        this.logo = this._sanitizer.bypassSecurityTrustUrl(this.setting.get('App.LogoSmall'));
        this.userImage = this.appSession.getUserImage();
        this.userImageFileName = this.appSession.getUserImageFileName();
        this.shownLoginName = this.appSession.getUserFullName();
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) =>
            subscription.unsubscribe()
        );
    }
    async ngOnInit() {
            let adminCheck = this._accountService.currentIsInRole("Admin");
            let superAdminCheck = this._accountService.currentIsInRole("Super Admin");
            
            let subscription = forkJoin([adminCheck, superAdminCheck]).subscribe(([isAdmin, isSuperAdmin]) => {
              this.isAdmin = isAdmin || isSuperAdmin;
              this.rolesLoaded = true;
            });
            this.subscriptions.push(subscription);
        //
        // TODO - NOTE: UI language fr hidden until get more traslations.
        //
        this.appLogo = this.setting.get('App.LogoSmall');
        this.appLogoName = (this.setting.get('App.LogoName') === '' || this.setting.get('App.LogoName') === null) ? 'ISU Core' : this.setting.get('App.LogoName');
        this.languages = _.filter(this.localization.languages, l => !l.isDisabled && l.name !== 'fr');
        this.currentLanguage = this.localization.currentLanguage;

       /* const subscription1 = this._sessionService.isAdminOrSuperAdmin().subscribe((result)=>{
            this.isAdmin = result;
        });
        this.subscriptions.push(subscription1);

        if (!this._notificationService.connected) {
            this._notificationService.hub_connect();
          }

          this._sessionService.getCurrentLoginInformations().toPromise().then((resp) => {
            this.userId = resp.user.id;
            let newItemSubscription = this._chatMessagesService.getMessageQtyByUserId(resp.user.id).subscribe((response) => {
                this.notifyNumber = response;
            });

            this.subscriptions.push(newItemSubscription);
          });

          let subscription2 = this._notificationService.notify_itemsChanged.subscribe((notificationQty) => {
            console.log("qty", notificationQty);
            this.notifyNumber = notificationQty;

          });
          this.subscriptions.push(subscription2);

          this.isUser = await this._accountService.currentIsInRole("User").toPromise();

        if (this.isUser){
            this.userSubscription = await this._subscriptionService.getLastUserSubscription().toPromise();

            if (this.userSubscription.subscriptionId > 0 && this.userSubscription.endDate >= dayjs() && this.userSubscription.type != "Unsubscribed")
            {
                this.isUserSubscribed = true;
            }
        }

        let isAdmin = await this._accountService.currentIsInRole("Admin").toPromise();
        let isSuperAdmin = await this._accountService.currentIsInRole("Super Admin").toPromise();

        if (isAdmin || isSuperAdmin) {
            this.isUserSubscribed = true;
        }*/

    }
    ngOnChanges(changes: SimpleChanges): void {
        if (this.sidenav && this._sidenav === null) {
            this._sidenav = this.sidenav;
        }
    }
    search() {
        this.router.navigate(['app/users'], { queryParams: { keyword: this.keyword } });
    }
    logout(): void {
        this._authService.logout();
    }
    changeLanguage(languageName: string): void {
        const input = new ChangeUserLanguageDto();
        input.languageName = languageName;

        this._userService.changeLanguage(input).subscribe(() => {
            abp.utils.setCookieValue(
                'Abp.Localization.CultureName',
                languageName,
                new Date(new Date().getTime() + 5 * 365 * 86400000), // 5 year
                abp.appPath
            );

            window.location.reload();
        });
    }

    closeSidebar() {
        if (window.innerWidth < 993) {
            this._sidebarService.close();
        }
    }

    resetChatNotifications() {
        this._notificationService.resetMessageCounter();
    }

}
