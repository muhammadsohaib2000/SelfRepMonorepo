import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "dayjs";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    AddressInformationServiceProxy,
    OtherPropertyDetailsDto,
    AssetsServiceProxy, ExSpouseInformationServiceProxy, GeneralInformationServiceProxy,
    SpouseInformationServiceProxy,
    LandAddModel,
    PropertyAddModel,
    BankAccountAddModel,
    OtherPropertyAddModel,
    SubscriptionServiceProxy,
    OtherPropertyDto,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../../question-footer/question-footer.component';
import {ActionType, ItemOtherPropertyDetailAction} from './item-other-property-detail/item-other-property-detail.component';
import {Router} from '@angular/router';
import {forEach} from "lodash-es";
import { AppConsts } from '@shared/AppConsts';

@Component({
    selector: 'app-assets-other-property',
    templateUrl: './assets-other-property.component.html',
    styleUrls: ['./assets-other-property.component.less']
})
export class AssetsOtherPropertyComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    itemsList: OtherPropertyDetailsDto[] = [];

    itemSelected: number = undefined;

    form: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementUserId = -1;
    elementId = -1;

    constructor(
        injector: Injector,
        router: Router,
        private readonly _assetsService: AssetsServiceProxy,
        private readonly _spouseInformationService: SpouseInformationServiceProxy,
        private readonly _addressInformationService: AddressInformationServiceProxy,
        private readonly _generalInformationService: GeneralInformationServiceProxy,
        private readonly _exSpouseService: ExSpouseInformationServiceProxy,
        private _subscriptionService: SubscriptionServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy
    ) {
        super(injector);
        // router.events.forEach((event) => {
        //     if (event instanceof NavigationStart) {
        //         if (this.mode == QuestionMode.edit && this.isFirstTime) {
        //             if (this.childrenList.length > 0) {
        //                 this.childrenList.forEach(element => {
        //                     this.deleteChild(element.id);
        //                 });
        //             }
        //         }
        //     }
        // });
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
        // await this.updateAddressData();

        // Get all childrens if exists
        console.log("1");

        var result = await this._assetsService
        .getOtherProperty()
        .toPromise();

        console.log("2");
        if (result.otherPropertiesList != undefined)
            this.itemsList = result.otherPropertiesList;
        console.log("3");

        this.isUpdate = this.itemsList.length > 0 ? true : false;
        this.elementUserId = this.itemsList.length ? result.userId : -1;
        this.elementId = this.itemsList.length ? result.id : -1;

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }

        // this.hasChild
        // if (!this.isFirstTime)
        //     this.hasChild = this.childrenList.length > 0 && this.childrenList[0].age > 0;
        // console.log('Children Has Child', this.hasChild);
        this.initForm();
    }

    initForm(data?: OtherPropertyDetailsDto) {
        this.form = new FormGroup({
            details: new FormControl<string>({
                value: data ? data.details : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            category: new FormControl<string>({
                value: data ? data.category : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            estimatedValueOnMarriageDate: new FormControl<number>({
                value: data ? data.estimatedValueOnMarriageDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
            estimatedValueOnValuationDate: new FormControl<number>({
                value: data ? data.estimatedValueOnValuationDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
            estimatedValueToday: new FormControl<number>({
                value: data ? data.estimatedValueToday : undefined,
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
        console.log('SAVE LIST', this.itemsList);
        if (this.itemsList.length == 0) {
            this.itemsList.push(new OtherPropertyDetailsDto({
                details: "_",
                category: undefined,
                estimatedValueOnMarriageDate: undefined,
                estimatedValueOnValuationDate: undefined,
                estimatedValueToday: undefined,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));

        if (this.isUpdate) {
            return await this._assetsService.updateOtherProperty(new OtherPropertyDto({
                id: this.elementId,
                userId: this.elementUserId,
                otherPropertiesList: this.itemsList,
            })).toPromise();
        } else {
            return await this._assetsService.createOtherProperty(new OtherPropertyAddModel({
                otherPropertiesList: this.itemsList,
            })).toPromise();
        }
    }

    addItem() {
        console.log('this.form.valid>>');
        console.log(this.form.valid);
        console.log('this.form>>');
        console.log(this.form);
        if (this.form.valid) {
            const newItem = new OtherPropertyDetailsDto({
                details: (this.form.value.details as string),
                category: (this.form.value.category as string),
                estimatedValueOnMarriageDate: (this.form.value.estimatedValueOnMarriageDate as number),
                estimatedValueOnValuationDate: (this.form.value.estimatedValueOnValuationDate as number),
                estimatedValueToday: (this.form.value.estimatedValueToday as number),
                id: -1
            });
            if (this.itemSelected == undefined) {
                this.itemsList.push(newItem);
                console.log(newItem);
                console.log(this.form);
            } else {
                this.itemsList[this.itemSelected] = newItem;
            }
            this.initForm();
            this.itemSelected = undefined;
        }
    }

    async refreshList() {
        var result = await this._assetsService
            .getOtherProperty()
            .toPromise();

        this.itemsList = result.otherPropertiesList;
    }

    captureItemAction(itemAction: ItemOtherPropertyDetailAction) {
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
