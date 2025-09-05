import {Component, Injector, Input, OnDestroy, OnInit, ViewEncapsulation} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {AppComponentBase} from '@shared/app-component-base';
import {MenuItem} from '@shared/layout/menu-item';
import {AccountServiceProxy, GeneralInformationDto, GeneralInformationServiceProxy, SessionServiceProxy, SubscriptionRangeDto, SubscriptionServiceProxy} from '@shared/service-proxies/service-proxies';
import {AppSessionService} from '@shared/session/app-session.service';
import {Subscription} from 'rxjs';
import {environment} from '../../environments/environment';
import { Dayjs } from 'dayjs';
import * as dayjs from 'dayjs';
import { SidebarService } from './service/sidebar.service';

@Component({
    selector: 'sidebar-nav',
    templateUrl: './sidebar-nav.component.html',
    styleUrls: ['./sidebar-nav.component.less'],
    encapsulation: ViewEncapsulation.None
})
export class SideBarNavComponent extends AppComponentBase implements OnInit, OnDestroy {    
    menuItemsMAIN: MenuItem[] = [];
    menuItemsMANAGEMENT: MenuItem[]= [];
    menuItemsAPP: MenuItem[] = [];
    menuItemsQuestions: MenuItem[]= [];
    subscriptions: Subscription[] = [];
    isDemoHostname = false;
    isUser: boolean = false;
    isUserSubscribed: boolean = false;
    userSubscription: SubscriptionRangeDto;    
    isAlberta: boolean = false;
    isAlreadyAlberta: boolean = false;

    constructor(
        injector: Injector,
        private _session: AppSessionService,
        private _sessionService: SessionServiceProxy,
        private _matDialog: MatDialog,
        private _accountService: AccountServiceProxy,
        private _subscriptionService: SubscriptionServiceProxy,
        private _generalInfoService: GeneralInformationServiceProxy,
        private sidebarService: SidebarService
    ) {
        super(injector);
    }
   

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    async ngOnInit() {
        this.isDemoHostname = environment.production;
        this.isUser = await this._accountService.currentIsInRole("User").toPromise();

        if (this.isUser){
            this.userSubscription = await this._subscriptionService.getLastUserSubscription().toPromise();

            if (this.userSubscription.subscriptionId > 0 && this.userSubscription.endDate >= dayjs() && this.userSubscription.type != "Unsubscribed")
            {
                this.isUserSubscribed = true;
            }

            this.sidebarService.currentAlbertaState.subscribe(data => {
                if (data){
                    if (this.menuItemsQuestions.find(x => x.name == '11- Family Law') == undefined)
                    {
                        this.isAlreadyAlberta = true;
                        this.menuItemsQuestions.push(
                            new MenuItem(this.l('11- Family Law'), '', 'assignment', '/app/forms/financial/family-law'),
                            new MenuItem(this.l('12- Claim'), '', 'assignment', '/app/forms/financial/claim'),
                            new MenuItem(this.l('13- Claim Divorce'), '', 'assignment', '/app/forms/financial/divorce'),
                        );
                    }                       
                }                
            });

            if ((await this._generalInfoService.getByUserId(this.appSession.userId).toPromise()).provinceOrStateOfResidence == "AB")
            {
                this.isAlberta = true;
            }
        }
        this.menuItemsAPP = [
            new MenuItem(this.l('Dashboard'), '', 'dashboard', '/app/home'),
            new MenuItem(this.l('Account'), 'Pages.Settings', 'account_circle', '/app/settings', null, true),
            // new MenuItem(this.l('Intake Forms'), 'Pages.Users.Activation', 'folder', '/app/forms'),
            // new MenuItem(this.l('Financial Expenses Forms'), '', 'attach_money', '/app/forms/financial/expenses'),
            // new MenuItem(this.l('Financial Earners Forms'), '', 'attach_money', '/app/forms/financial/earners'),

        ];

        this.menuItemsMANAGEMENT = [
            new MenuItem(this.l('Users'), 'Pages.Users', 'person', '/app/users'),
            new MenuItem(this.l('Roles'), 'Pages.Roles', 'local_offer', '/app/roles'),
            new MenuItem(this.l('Forms Management'), 'Pages.Users', 'folder', '/app/form-management'),
            // new MenuItem(this.l('Profiles'), 'Pages.Profile', 'group', '/app/profile'),
            new MenuItem(this.l('Documents'), 'Pages.Users', 'folder', '/app/documents'),
            new MenuItem(this.l('Coupons'), 'Pages.Users', 'folder', '/app/coupons'),
            new MenuItem(this.l('Support Videos'), 'Pages.Users', 'videocam', '/app/manage/support-videos'),
            new MenuItem(this.l('JudicialCourts'), 'Pages.ManagementJudicialCourts', 'gavel', '/app/judicial/courts'),
            new MenuItem(this.l('ManagementLawyers'), 'Pages.ManagementLawyers', 'school', '/app/manage/lawyers'),
        ];

        this.menuItemsMAIN = [
            new MenuItem(this.l('Home page'), '', 'explore', 'https://myselfrep.com/'),
        ];

        if (this.isUserSubscribed){
            this.menuItemsMAIN.push(new MenuItem(this.l('Support Videos'), '', 'videocam', '/app/help/support-videos'));
        }

        this.menuItemsMAIN.push(
            new MenuItem(this.l('Online Support'), '', 'help', '/app/online-support'),
            new MenuItem(this.l('End User Agreement'), '', 'assignment_turned_in', '/app/end-user'),
        );

        if (this.isUserSubscribed){
            this.menuItemsQuestions = [
                new MenuItem(this.l('1- General Information'), '', 'assignment', '/app/forms/intake'),
                new MenuItem(this.l('2- Income'), '', 'attach_money', '/app/forms/financial/income'),
                new MenuItem(this.l('3- Expenses'), '', 'attach_money', '/app/forms/financial/expenses'),
                new MenuItem(this.l('4- Earners'), '', 'attach_money', '/app/forms/financial/earners'),
                new MenuItem(this.l('5- Assets'), '', 'attach_money', '/app/forms/financial/assets'),
                new MenuItem(this.l('6- Debts and other Liabilities'), '', 'attach_money', '/app/forms/financial/liabilities'),
                new MenuItem(this.l('7- Property, Debts and other Liabilities on date of marriage'), '', 'attach_money', '/app/forms/financial/liabilitie-on-marriage'),
                new MenuItem(this.l('8- Excluded Properties'), '', 'attach_money', '/app/forms/financial/excluded-properties'),
                new MenuItem(this.l('9- Disposed-of Properties'), '', 'attach_money', '/app/forms/financial/disposed-property'),
                new MenuItem(this.l('10- Child Support'), '', 'attach_money', '/app/forms/financial/child-support'),
               /* new MenuItem(this.l('11- Family Law'), '', 'assignment', '/app/forms/financial/family-law'),
                new MenuItem(this.l('12- Claim'), '', 'assignment', '/app/forms/financial/claim'),
                new MenuItem(this.l('13- Claim Divorce'), '', 'assignment', '/app/forms/financial/divorce'),*/
            ];

            if (this.isAlberta && !this.isAlreadyAlberta) {
                if (this.menuItemsQuestions.find(x => x.name == '11- Family Law') == undefined)
                {
                    this.menuItemsQuestions.push(
                        new MenuItem(this.l('11- Family Law'), '', 'assignment', '/app/forms/financial/family-law'),
                        new MenuItem(this.l('12- Claim'), '', 'assignment', '/app/forms/financial/claim'),
                        new MenuItem(this.l('13- Claim Divorce'), '', 'assignment', '/app/forms/financial/divorce'),
                    );
                } 
            }

            // this.menuItemsAPP.push(new MenuItem(this.l('Intake Forms'), '', 'assignment', '/app/forms/intake'));
            this.menuItemsAPP.push(new MenuItem(this.l('Intake Forms'), '', 'assignment', '', this.menuItemsQuestions));
            this.menuItemsMAIN.push(new MenuItem(this.l('Child Support Calculator'), '', 'child_care', '/app/child-support-calculator'));
        }

        if (this.userSubscription && this.userSubscription.type != "Unsubscribed"){
            this.menuItemsAPP.push(new MenuItem(this.l('My Documents'), '', 'folder', '/app/mydocuments'));
            this.menuItemsAPP.push(new MenuItem(this.l('MenuLawyers'), '', 'school', '/app/manage/lawyers'));
        }
        // this.menuItemsMAIN = [
        //     // new MenuItem(this.l('Tenants'), 'Pages.Tenants', 'business', '/app/tenants'),
        //     // new MenuItem(this.l('Todo'), 'Pages.Tasks', 'done_all', '/app/todo', null, true),
        // ];

        // this._sessionService.isAdmin(this._session.userId).toPromise().then((result)=>{
        //     if(result){
        //         this.menuItemsMANAGEMENT.push(new MenuItem(this.l('Users'), 'Pages.Users', 'people', '/app/users'));
        //         this.menuItemsMANAGEMENT.push(new MenuItem(this.l('Roles'), 'Pages.Roles', 'local_offer', '/app/roles'));
        //     }
        // })
        // this.menuItemsAPP = [
        // new MenuItem(this.l('Settings'), 'Pages.Settings', 'settings', '/app/settings'),
        //     new MenuItem(this.l('GlobalSettings'), 'Pages.GlobalSettings', 'settings', '/app/global-settings', [], false,
        //         () => {
        //             // IMPORTANT: require css limit content height,
        //             // .custom-mat-dialog-content { max-height: 55vh; }
        //             this._matDialog.open(GlobalSettingsDialogComponent, {
        //                 panelClass: 'container',
        //                 maxWidth: window.innerWidth < 768 ? '99vw' : '65vw',
        //                 minHeight: '30vh',
        //                 maxHeight: '80vh',
        //                 position: {
        //                     top: '15vh'
        //                 },
        //                 disableClose: true,
        //                 hasBackdrop: true
        //             });
        //         }),
        //     new MenuItem(this.l('SelfRep'), '', 'info', 'https://www.isucorp.ca/isu-core'),
        //     new MenuItem(this.l('About'), '', 'info', '/app/about')
        // ];
    }

    showMenuItem(menuItem): boolean {
        if (menuItem.permissionName) {
            return this.permission.isGranted(menuItem.permissionName) && menuItem.hasActiveLicence;
        }
        return menuItem.hasActiveLicence;
    }
}
