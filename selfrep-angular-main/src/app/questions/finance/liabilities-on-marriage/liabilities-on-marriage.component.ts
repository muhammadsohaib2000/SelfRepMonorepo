import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "dayjs";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    AddressInformationServiceProxy,
    LiabilityOnMarriageDetailsDto,
    LiabilitiesOnMarriageServiceProxy, ExSpouseInformationServiceProxy, GeneralInformationServiceProxy,
    SpouseInformationServiceProxy,
    LandAddModel,
    PropertyAddModel,
    BankAccountAddModel,
    LiabilityOnMarriageAddModel,
    SubscriptionServiceProxy,
    LiabilityOnMarriageDto,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../question-footer/question-footer.component';
import {ActionType, ItemLiabilitiesOnMarriageDetailAction} from './item-liabilities-on-marriage-detail/item-liabilities-on-marriage-detail.component';
import {Router} from '@angular/router';
import {forEach} from "lodash-es";
import { AppConsts } from '@shared/AppConsts';

@Component({
    selector: 'app-liabilities-on-marriage',
    templateUrl: './liabilities-on-marriage.component.html',
    styleUrls: ['./liabilities-on-marriage.component.less']
})
export class LiabilitiesOnMarriageComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    itemsList: LiabilityOnMarriageDetailsDto[] = [];

    itemSelected: number = undefined;

    form: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

    constructor(
        injector: Injector,
        router: Router,
        private readonly _liabilitiesOnMarriageService: LiabilitiesOnMarriageServiceProxy,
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

        var result = await this._liabilitiesOnMarriageService
        .get()
        .toPromise();

        if (result.liabilities != undefined)
            this.itemsList = result.liabilities;

        this.isUpdate = this.itemsList.length > 0 ? true : false;

        this.elementId = result.userId ? result.id : -1;
        this.elementUserId = result.userId ? result.userId : -1;

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }

        this.initForm();
    }

    initForm(data?: LiabilityOnMarriageDetailsDto) {
        this.form = new FormGroup({
            categoryAndDetails: new FormControl<string>({
                value: data ? data.categoryAndDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            assetsValueOnMarriageDate: new FormControl<number>({
                value: data ? data.assetsValueOnMarriageDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
            liabilitiesValueOnMarriageDate: new FormControl<number>({
                value: data ? data.liabilitiesValueOnMarriageDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
        });
    }

    async captureAction(action: FooterActionType) {
        switch (action) {
            case FooterActionType.SaveAndExit: {
                await this.doSaveAndExit();
                break;
            }
            case FooterActionType.Next: {
                await this.doNext();
                break;
            }
            case FooterActionType.Previous: {
                await this.doPrevious();
                break;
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
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                await this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async doPrevious() {
        this.action.emit(StepAction.Previous);
    }

    private async save() {
        if (this.itemsList.length == 0) {
            this.itemsList.push(new LiabilityOnMarriageDetailsDto({
                categoryAndDetails: "_",
                assetsValueOnMarriageDate: undefined,
                liabilitiesValueOnMarriageDate: undefined,
                id: -1
            }));
        }
        
        abp.notify.success(this.l('SavedSuccessfully'));

        if (this.isUpdate) {
            return await this._liabilitiesOnMarriageService.update(new LiabilityOnMarriageDto({
                id: this.elementId,
                userId: this.elementUserId,
                liabilities: this.itemsList,
            })).toPromise();
        } else {
            return await this._liabilitiesOnMarriageService.create(new LiabilityOnMarriageAddModel({
                liabilities: this.itemsList,
            })).toPromise();
        }
    }

    addItem() {
        if (this.form.valid) {
            const newItem = new LiabilityOnMarriageDetailsDto({
                categoryAndDetails: (this.form.value.categoryAndDetails as string),
                assetsValueOnMarriageDate: (this.form.value.assetsValueOnMarriageDate as number),
                liabilitiesValueOnMarriageDate: (this.form.value.liabilitiesValueOnMarriageDate as number),
                id: -1
            });
            if (this.itemSelected == undefined) {
                this.itemsList.push(newItem);
            } else {
                this.itemsList[this.itemSelected].categoryAndDetails = newItem.categoryAndDetails;
                this.itemsList[this.itemSelected].assetsValueOnMarriageDate = newItem.assetsValueOnMarriageDate;
                this.itemsList[this.itemSelected].liabilitiesValueOnMarriageDate = newItem.liabilitiesValueOnMarriageDate;
            }
            this.initForm();
            this.itemSelected = undefined;
        }
    }

    async refreshList() {
        var result = await this._liabilitiesOnMarriageService
            .get()
            .toPromise();

        this.itemsList = result.liabilities;
    }

    captureItemAction(itemAction: ItemLiabilitiesOnMarriageDetailAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.itemSelected = this.itemsList.indexOf(itemAction.data);
                this.initForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                this.itemsList.splice(this.itemsList.indexOf(itemAction.data), 1);
                break;
        }
    }
}
