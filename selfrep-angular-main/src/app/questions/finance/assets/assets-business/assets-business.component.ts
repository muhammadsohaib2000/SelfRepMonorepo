import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "dayjs";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    AddressInformationServiceProxy,
    BusinessDetailsDto,
    AssetsServiceProxy, ExSpouseInformationServiceProxy, GeneralInformationServiceProxy,
    SpouseInformationServiceProxy,
    LandAddModel,
    PropertyAddModel,
    BankAccountAddModel,
    BusinessAddModel,
    SubscriptionServiceProxy,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../../question-footer/question-footer.component';
import {ActionType, ItemBusinessDetailAction} from './item-business-detail/item-business-detail.component';
import {Router} from '@angular/router';
import {forEach} from "lodash-es";

@Component({
    selector: 'app-assets-business',
    templateUrl: './assets-business.component.html',
    styleUrls: ['./assets-business.component.less']
})
export class AssetsBusinessComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    itemsList: BusinessDetailsDto[] = [];

    itemSelected: number = undefined;

    form: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    constructor(
        injector: Injector,
        router: Router,
        private readonly _assetsService: AssetsServiceProxy,
        private readonly _spouseInformationService: SpouseInformationServiceProxy,
        private readonly _addressInformationService: AddressInformationServiceProxy,
        private readonly _generalInformationService: GeneralInformationServiceProxy,
        private readonly _exSpouseService: ExSpouseInformationServiceProxy,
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
        
        var result = await this._assetsService
        .getBusiness()
        .toPromise();
        
        
        if (result.businessList != undefined)
            this.itemsList = result.businessList;
        
        this.isUpdate = this.itemsList.length > 0 ? true : false;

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

    initForm(data?: BusinessDetailsDto) {
        this.form = new FormGroup({
            companyName: new FormControl<string>({
                value: data ? data.companyName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            interest: new FormControl<string>({
                value: data ? data.interest : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            estimatedMarketValueOnMarriageDate: new FormControl<number>({
                value: data ? data.estimatedMarketValueOnMarriageDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
            estimatedMarketValueOnValuationDate: new FormControl<number>({
                value: data ? data.estimatedMarketValueOnValuationDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
            estimatedMarketValueToday: new FormControl<number>({
                value: data ? data.estimatedMarketValueToday : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
        });
    }

    async captureAction(action: FooterActionType) {
        switch (action) {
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

    // private async doSaveAndExit() {
    //     console.log('Children information', 'Save and Exit');
    // }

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
            this.itemsList.push(new BusinessDetailsDto({
                companyName: "_",
                interest: undefined,
                estimatedMarketValueOnMarriageDate: undefined,
                estimatedMarketValueOnValuationDate: undefined,
                estimatedMarketValueToday: undefined,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        
        if (this.isUpdate) {
            return await this._assetsService.updateBusiness(new BusinessAddModel({
                businessList: this.itemsList,
            })).toPromise();
        } else {
            return await this._assetsService.createBusiness(new BusinessAddModel({
                businessList: this.itemsList,
            })).toPromise();
        }
    }

    addItem() {
        console.log('this.form.valid>>');
        console.log(this.form.valid);
        console.log('this.form>>');
        console.log(this.form);
        if (this.form.valid) {
            const newItem = new BusinessDetailsDto({
                companyName: (this.form.value.companyName as string),
                interest: (this.form.value.interest as string),
                estimatedMarketValueOnMarriageDate: (this.form.value.estimatedMarketValueOnMarriageDate as number),
                estimatedMarketValueOnValuationDate: (this.form.value.estimatedMarketValueOnValuationDate as number),
                estimatedMarketValueToday: (this.form.value.estimatedMarketValueToday as number),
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
            .getBusiness()
            .toPromise();

        this.itemsList = result.businessList;
    }

    captureItemAction(itemAction: ItemBusinessDetailAction) {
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
