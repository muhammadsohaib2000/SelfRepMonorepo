import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "dayjs";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    AddressInformationServiceProxy,
    BankAccountDetailsDto,
    AssetsServiceProxy, ExSpouseInformationServiceProxy, GeneralInformationServiceProxy,
    SpouseInformationServiceProxy,
    LandAddModel,
    PropertyAddModel,
    BankAccountAddModel,
    SubscriptionServiceProxy,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../../question-footer/question-footer.component';
import {ActionType, ItemBankAccountDetailAction} from './item-bank-account-detail/item-bank-account-detail.component';
import {Router} from '@angular/router';
import {forEach} from "lodash-es";

@Component({
    selector: 'app-assets-bank-account',
    templateUrl: './assets-bank-account.component.html',
    styleUrls: ['./assets-bank-account.component.less']
})
export class AssetsBankAccountComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    itemsList: BankAccountDetailsDto[] = [];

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
        .getBankAccount()
        .toPromise();
        

        if (result.bankAccounts != undefined)
            this.itemsList = result.bankAccounts;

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

    initForm(data?: BankAccountDetailsDto) {
        this.form = new FormGroup({
            category: new FormControl<string>({
                value: data ? data.category : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            institution: new FormControl<string>({
                value: data ? data.institution : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            description: new FormControl<string>({
                value: data ? data.description : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            accountNumber: new FormControl<string>({
                value: data ? data.accountNumber : '',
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
            this.itemsList.push(new BankAccountDetailsDto({
                category: undefined,
                institution: undefined,
                description: undefined,
                accountNumber: "_",
                estimatedValueOnMarriageDate: undefined,
                estimatedValueOnValuationDate: undefined,
                estimatedValueToday: undefined,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));

        if (this.isUpdate) {
            return await this._assetsService.updateBankAccount(new BankAccountAddModel({
                bankAccounts: this.itemsList,
            })).toPromise();
        } else {
            return await this._assetsService.createBankAccount(new BankAccountAddModel({
                bankAccounts: this.itemsList,
            })).toPromise();
        }
    }

    addItem() {
        console.log('this.form.valid>>');
        console.log(this.form.valid);
        console.log('this.form>>');
        console.log(this.form);
        if (this.form.valid) {
            const newItem = new BankAccountDetailsDto({
                category: (this.form.value.category as string),
                description: (this.form.value.description as string),
                institution: (this.form.value.institution as string),
                accountNumber: (this.form.value.accountNumber as string),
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
            .getBankAccount()
            .toPromise();

        this.itemsList = result.bankAccounts;
    }

    captureItemAction(itemAction: ItemBankAccountDetailAction) {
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
