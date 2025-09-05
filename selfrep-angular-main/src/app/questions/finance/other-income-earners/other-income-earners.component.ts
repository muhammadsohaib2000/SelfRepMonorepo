import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../shared/app-component-base";
import {FooterActionType} from "../../question-footer/question-footer.component";
import {OtherIncomeEarnersDto, OtherIncomeEarnersServiceProxy, OtherIncomeEarnersAddModel, WorkAt, PaymentFrequency, SubscriptionServiceProxy, ConfigurationServiceProxy} from "../../../../shared/service-proxies/service-proxies";
import {QuestionMode, StepAction} from "../../../forms/forms.component";
import { List } from 'lodash';
import { AppConsts } from '@shared/AppConsts';

@Component({
    selector: 'app-other-income-earners',
    templateUrl: './other-income-earners.component.html',
    styleUrls: ['./other-income-earners.component.less']
})
export class OtherIncomeEarnersComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;

    otherIncomeEarnersForm: FormGroup;
    partnerYearlyIncome: number = undefined;
    contributorYearlyIncome: number = undefined;
    adultsList: string[] = [];
    childList: string[] = [];

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

    get PFWeekly() {
        return PaymentFrequency._0;
    }

    get PFBiWeekly() {
        return PaymentFrequency._1;
    }

    get PFMonthly() {
        return PaymentFrequency._2;
    }

    get WAOffice() {
        return WorkAt._0;
    }

    get WAHome() {
        return WorkAt._1;
    }

    constructor(
        injector: Injector,
        private readonly financialEarnersService: OtherIncomeEarnersServiceProxy,
        private _subscriptionService: SubscriptionServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy

    ) {
        super(injector);
    }

    get todayDate() {
        return new Date()
    }

    async ngOnInit() {
        // check onetime subscription
        this.haveActiveOneTimeSubscription = await this.subscriptionServiceProxy
        .haveActiveOneTimeSubscription()
        .toPromise();

        const isFormCompleted = await this.configurationService.getIsFormsCompleted().toPromise();

        // check if previous data exists
        //todo
        let existingData = await this.financialEarnersService
            .get()
            .toPromise();
        
        this.isUpdate = existingData.userId ? true : false;
        this.elementId = existingData.userId ? existingData.id : -1;
        this.elementUserId = existingData.userId ? existingData.userId : -1;

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }

        if(existingData.id != undefined) {
            if (existingData.adultList != undefined && existingData.adultList.length > 0) {
                this.adultsList = existingData.adultList;
            }
            if (existingData.childList != undefined && existingData.childList.length > 0) {
                this.childList = existingData.childList;
            }
        }
        
        console.log('Is first time?', this.isFirstTime);
        this.initForm(existingData.userId ? existingData : undefined);
    }

    initForm(data?: OtherIncomeEarnersDto) {
        this.otherIncomeEarnersForm = new FormGroup({
            anyOtherIncomeEarners: new FormControl<boolean>({
                value: data ? data.anyOtherIncomeEarners : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            doYouLiveAlone: new FormControl<boolean>({
                value: data ? data.doYouLiveAlone : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            adultList: new FormControl<string[]>({
                value: data ? data.adultList : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            childList: new FormControl<string[]>({
                value: data ? data.childList : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            partnerWorksAt: new FormControl<WorkAt>({
                value: data ? data.partnerWorksAt : WorkAt._0,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            partnerEarnings: new FormControl<number>({
                value: data ? data.partnerEarnings : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            partnerPaymentFrequency: new FormControl<PaymentFrequency>({
                value: data ? data.partnerPaymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            partnerHasNoIncome: new FormControl<boolean>({
                value: data ? data.partnerHasNoIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            contributionAmount: new FormControl<number>({
                value: data ? data.contributionAmount : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            contributionPaymentFrequency: new FormControl<PaymentFrequency>({
                value: data ? data.contributionPaymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
        });
    }

    async captureAction(actionType: FooterActionType) {
        switch (actionType) {
            case FooterActionType.SaveAndExit: {
                await this.doSaveAndExit();
                break;
            }
            case FooterActionType.Next: {
                await this.doNext();
                break;
            }
            case FooterActionType.Previous:
            {
                this.action.emit(StepAction.Previous);
            }
        }
    }

    private redirectSubscription(): void {
        console.log("Redirect");
        this._subscriptionService
            .getLastUserSubscription()
            .subscribe( (response) => {
                if (response.type == "Unsubscribed") {
                    window.location.href = AppConsts.appBaseUrl + "/app/payment-subscription";
                } else {
                    this.ngOnInit();
                }
            });
    }

    private async doSaveAndExit() {
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                this.redirectSubscription();
            } else return;
        } else {
            this.redirectSubscription();
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async doNext() {
        console.log('Income Earners', 'Next');
        console.log('this.isFirstTime>>');
        console.log(this.isFirstTime);
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async save() {
        // this.generalInformationForm.markAllAsTouched();
        this.otherIncomeEarnersForm.value.childList = this.childList;
        this.otherIncomeEarnersForm.value.adultList = this.adultsList;
        if (this.otherIncomeEarnersForm.valid) {
            if (this.isUpdate) {
                const model = new OtherIncomeEarnersDto({
                    id: this.elementId,
                    userId: this.elementUserId,
                    anyOtherIncomeEarners: (this.otherIncomeEarnersForm.value.anyOtherIncomeEarners as boolean),
                    doYouLiveAlone: (this.otherIncomeEarnersForm.value.doYouLiveAlone as boolean),
                    adultList: (this.otherIncomeEarnersForm.value.adultList as string[]),
                    childList: (this.otherIncomeEarnersForm.value.childList as string[]),
                    partnerWorksAt: (this.otherIncomeEarnersForm.value.partnerWorksAt as WorkAt),
                    partnerEarnings: (this.otherIncomeEarnersForm.value.partnerEarnings as number),
                    partnerPaymentFrequency: (this.otherIncomeEarnersForm.value.partnerPaymentFrequency as PaymentFrequency),
                    partnerHasNoIncome: (this.otherIncomeEarnersForm.value.partnerHasNoIncome as boolean),
                    contributionAmount: (this.otherIncomeEarnersForm.value.contributionAmount as number),
                    contributionPaymentFrequency: (this.otherIncomeEarnersForm.value.contributionPaymentFrequency as PaymentFrequency),
                })
    
                let result = await this.financialEarnersService.update(model).toPromise();
                abp.notify.success(this.l('SavedSuccessfully'));
                return !!result?.userId;
            } else {
                const model = new OtherIncomeEarnersAddModel({
                    anyOtherIncomeEarners: (this.otherIncomeEarnersForm.value.anyOtherIncomeEarners as boolean),
                    doYouLiveAlone: (this.otherIncomeEarnersForm.value.doYouLiveAlone as boolean),
                    adultList: (this.otherIncomeEarnersForm.value.adultList as string[]),
                    childList: (this.otherIncomeEarnersForm.value.childList as string[]),
                    partnerWorksAt: (this.otherIncomeEarnersForm.value.partnerWorksAt as WorkAt),
                    partnerEarnings: (this.otherIncomeEarnersForm.value.partnerEarnings as number),
                    partnerPaymentFrequency: (this.otherIncomeEarnersForm.value.partnerPaymentFrequency as PaymentFrequency),
                    partnerHasNoIncome: (this.otherIncomeEarnersForm.value.partnerHasNoIncome as boolean),
                    contributionAmount: (this.otherIncomeEarnersForm.value.contributionAmount as number),
                    contributionPaymentFrequency: (this.otherIncomeEarnersForm.value.contributionPaymentFrequency as PaymentFrequency),
                })
    
                let result = await this.financialEarnersService.create(model).toPromise();
                abp.notify.success(this.l('SavedSuccessfully'));
                return !!result?.userId;
            }
        }
    }

    getPartnerYearlyIncome() {
        if (this.otherIncomeEarnersForm.value.partnerPaymentFrequency !== undefined) {
            const partnerPaymentFrequency = this.otherIncomeEarnersForm.value.partnerPaymentFrequency as PaymentFrequency;
            const income = this.otherIncomeEarnersForm.value.partnerEarnings as number;
            this.partnerYearlyIncome = this.calculateYearlyIncome(income, partnerPaymentFrequency);
        }
    }

    getContributorYearlyIncome() {
        if (this.otherIncomeEarnersForm.value.contributionPaymentFrequency !== undefined) {
            const contributionPaymentFrequency = this.otherIncomeEarnersForm.value.contributionPaymentFrequency as PaymentFrequency;
            const income = this.otherIncomeEarnersForm.value.contributionAmount as number;
            this.contributorYearlyIncome = this.calculateYearlyIncome(income, contributionPaymentFrequency);
        }
    }
}

