import {Component, Injector, OnDestroy, OnInit} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import * as dayjs from '@node_modules/dayjs';
import {AppComponentBase} from '@shared/app-component-base';
import {
    AccountServiceProxy,
    AddressInformationDto,
    AddressInformationServiceProxy,
    ChildrenInformationDto,
    ChildrenInformationServiceProxy,
    ConfigurationServiceProxy,
    EmpInfoType,
    EmploymentInformationDto,
    EmploymentInformationServiceProxy,
    ExSpouseInformationDto,
    ExSpouseInformationServiceProxy,
    FormStatus,
    GeneralInformationDto,
    GeneralInformationServiceProxy,
    PreviousCourtInformationDto,
    PreviousCourtInformationServiceProxy,
    QuestionControlServiceProxy,
    SpouseInformationDto,
    SpouseInformationServiceProxy,
    TokenAuthServiceProxy
} from '@shared/service-proxies/service-proxies';
import {Subscription} from 'rxjs';

class UiThemeInfo {
    constructor(
        public name: string,
        public cssClass: string
    ) {
    }
}

class Setting {
    constructor(
        public appName: string,
        public licenceType: number,
        public licenceExpiration: dayjs.Dayjs,
        public logo: string,
        public logoName: string,
        public modules: string[],
        public theme: string
    ) {
    }
}

@Component({
    selector: 'app-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.less']
})
export class SettingsComponent extends AppComponentBase implements OnInit, OnDestroy {
    subscriptions: Subscription[] = [];
    twoFactorAuth = false;
    isUser: boolean = false;
    formStatus: FormStatus = undefined;
    isLoading: boolean = true;

    suGeneralInfo: GeneralInformationDto;
    suAddressInfo: AddressInformationDto;
    suExSpouseInfo: ExSpouseInformationDto[] = [];
    suRespondentInfo: SpouseInformationDto;
    suChildrenInfo: ChildrenInformationDto[] = [];
    suEmploymentInfo: EmploymentInformationDto;
    suRespondentEmploymentInfo: EmploymentInformationDto;
    suPreviousInfo: PreviousCourtInformationDto;

    constructor(
        injector: Injector,
        private _configurationService: ConfigurationServiceProxy,
        private _tokenAuthService: TokenAuthServiceProxy,
        private _dialog: MatDialog,
        private _accountService: AccountServiceProxy,
        private readonly _generalInfoService: GeneralInformationServiceProxy,
        private readonly _addressInfoService: AddressInformationServiceProxy,
        private readonly _exSpouseInfoService: ExSpouseInformationServiceProxy,
        private readonly _respondentService: SpouseInformationServiceProxy,
        private readonly _employmentService: EmploymentInformationServiceProxy,
        private readonly _childrenService: ChildrenInformationServiceProxy,
        private readonly _previousService: PreviousCourtInformationServiceProxy,
        private readonly _questionControl: QuestionControlServiceProxy
    ) {
        super(injector);
    }

    get FormStatusEmpty() {        
        return FormStatus._0
    }

    get FormStatusInProgress() {        
        return FormStatus._1
    }

    get FormStatusCompleted() {       
        return FormStatus._2
    }

    get FormStatusError() {        
        return FormStatus._3
    }

    get formDataLoaded() {        
        return this.formStatus === FormStatus._1 || this.formStatus === FormStatus._2;
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    async ngOnInit() {
        this.twoFactorAuth = await this._tokenAuthService.isTwoFactorEnabled().toPromise();
        // let subscription = this._tokenAuthService.isTwoFactorEnabled()
        //     .subscribe((value) => {
        //         this.twoFactorAuth = value;
        //     });
        // this.subscriptions.push(subscription);
        this.isUser = await this._accountService.currentIsInRole("User").toPromise();
        // let subscription2 = this._accountService.currentIsInRole("User").subscribe((result) => {
        //     this.isUser = result;
        // });
        // this.subscriptions.push(subscription2);
        this.formStatus = await this._questionControl.getFormStatus().toPromise();
        if (this.formStatus === FormStatus._1 || this.formStatus === FormStatus._2) {
            this.suGeneralInfo = await this._generalInfoService.getByUserId(this.appSession.userId).toPromise();
            this.suAddressInfo = await this._addressInfoService.getByUserId(this.appSession.userId).toPromise();
            this.suExSpouseInfo = await this._exSpouseInfoService.getByUserId(this.appSession.userId).toPromise();
            this.suRespondentInfo = await this._respondentService.getByUserId(this.appSession.userId).toPromise();
            this.suChildrenInfo = await this._childrenService.getByUserId(this.appSession.userId).toPromise();
            //this.suChildrenInfo = this.suChildrenInfo.filter(c => c.age > 0 && c.age < 100);
            this.suEmploymentInfo = await this._employmentService.getByUserId(this.appSession.userId, EmpInfoType._0).toPromise();
            this.suRespondentEmploymentInfo = await this._employmentService.getByUserId(this.appSession.userId, EmpInfoType._1).toPromise();
            this.suPreviousInfo = await this._previousService.getByUserId(this.appSession.userId).toPromise();
        }        
        
    }
}
