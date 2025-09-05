import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "dayjs";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    AddressInformationServiceProxy,
    ExcludedPropertyDetailsDto,
    ExcludedPropertiesServiceProxy, ExSpouseInformationServiceProxy, GeneralInformationServiceProxy,
    SpouseInformationServiceProxy,
    LandAddModel,
    PropertyAddModel,
    BankAccountAddModel,
    ExcludedPropertyAddModel,
    SubscriptionServiceProxy,
    ExcludedPropertyDto,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../question-footer/question-footer.component';
import {ActionType, ItemExcludedPropertyDetailAction} from './item-excluded-properties-detail/item-excluded-properties-detail.component';
import {Router} from '@angular/router';
import {forEach} from "lodash-es";

@Component({
    selector: 'app-excluded-properties',
    templateUrl: './excluded-properties.component.html',
    styleUrls: ['./excluded-properties.component.less']
})
export class ExcludedPropertiesComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    itemsList: ExcludedPropertyDetailsDto[] = [];

    itemSelected: number = undefined;

    form: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

    constructor(
        injector: Injector,
        router: Router,
        private readonly _excludedPropertiesService: ExcludedPropertiesServiceProxy,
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

        var result = await this._excludedPropertiesService
        .get()
        .toPromise();

        if (result.properties != undefined)
            this.itemsList = result.properties;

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

    initForm(data?: ExcludedPropertyDetailsDto) {
        this.form = new FormGroup({
            category: new FormControl<string>({
                value: data ? data.category : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            details: new FormControl<string>({
                value: data ? data.details : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            valueOnValuationDate: new FormControl<number>({
                value: data ? data.valueOnValuationDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
        });
    }

    async captureAction(action: FooterActionType) {
        switch (action) {
            case FooterActionType.SaveAndExit: {
                await this.doNext();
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
            this.itemsList.push(new ExcludedPropertyDetailsDto({
                details: "_",
                category: undefined,
                valueOnValuationDate: undefined,
                id: -1
            }));
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        
        if (this.isUpdate) {
            return await this._excludedPropertiesService.update(new ExcludedPropertyDto({
                id: this.elementId,
                userId: this.elementUserId,
                properties: this.itemsList
            })).toPromise();
        } else {
            return await this._excludedPropertiesService.create(new ExcludedPropertyAddModel({
                properties: this.itemsList,
            })).toPromise();
        }
    }

    addItem() {
        if (this.form.valid) {
            const newItem = new ExcludedPropertyDetailsDto({
                details: (this.form.value.details as string),
                category: (this.form.value.category as string),
                valueOnValuationDate: (this.form.value.valueOnValuationDate as number),
                id: -1
            });
            if (this.itemSelected == undefined) {
                this.itemsList.push(newItem);
            } else {
                this.itemsList[this.itemSelected] = newItem;
            }
            this.initForm();
            this.itemSelected = undefined;
        }
    }

    async refreshList() {
        var result = await this._excludedPropertiesService
            .get()
            .toPromise();

        this.itemsList = result.properties;
    }

    captureItemAction(itemAction: ItemExcludedPropertyDetailAction) {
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
