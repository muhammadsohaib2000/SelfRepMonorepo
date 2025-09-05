import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "dayjs";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    AddressInformationServiceProxy,
    PropertyDto,
    AssetsServiceProxy, ExSpouseInformationServiceProxy, GeneralInformationServiceProxy,
    SpouseInformationServiceProxy,
    LandAddModel,
    PropertyAddModel,
    SubscriptionServiceProxy,
    LandDto,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../../question-footer/question-footer.component';
import {ActionType, ItemPropertyAction} from './item-property/item-property.component';
import {Router} from '@angular/router';
import {forEach} from "lodash-es";

@Component({
    selector: 'app-assets-land',
    templateUrl: './assets-land.component.html',
    styleUrls: ['./assets-land.component.less']
})
export class AssetsLandComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    propertyList: PropertyDto[] = [];

    propertySelected: number = undefined;

    form: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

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
        console.log("1");
        
        var result = await this._assetsService
        .getLands()
        .toPromise();
        
        console.log("2");
        if (result.properties != undefined)
            this.propertyList = result.properties;
        console.log("3");

        this.isUpdate = this.propertyList.length > 0 ? true : false;
        this.elementId = result.userId ? result.id : -1;
        this.elementUserId = result.userId ? result.userId : -1;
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

    initForm(data?: PropertyDto) {
        this.form = new FormGroup({
            address: new FormControl<string>({
                value: data ? data.address : '',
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
        console.log('Land information', 'Next');
        if (this.isFirstTime) {
            const result = await this.save();
            console.log('Land SAVE RESULT', result);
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
        console.log('Land SAVE');
        console.log('Land SAVE LIST', this.propertyList);
        if (this.propertyList.length == 0) {
            this.propertyList.push(new PropertyDto({
                address: "_",
                estimatedValueOnMarriageDate: undefined,
                estimatedValueOnValuationDate: undefined,
                estimatedValueToday: undefined,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        if (this.isUpdate) {
            return await this._assetsService.updateLands(new LandDto({
                id: this.elementId,
                userId: this.elementUserId,
                properties: this.propertyList,
            })).toPromise();
        } else {
            return await this._assetsService.createLands(new LandAddModel({
                properties: this.propertyList,
            })).toPromise();
        }
    }

    addProperty() {
        if (this.form.valid) {
            const newProperty = new PropertyDto({
                address: (this.form.value.address as string),
                estimatedValueOnMarriageDate: (this.form.value.estimatedValueOnMarriageDate as number),
                estimatedValueOnValuationDate: (this.form.value.estimatedValueOnValuationDate as number),
                estimatedValueToday: (this.form.value.estimatedValueToday as number),
                id: -1
            });
            if (this.propertySelected == undefined) {
                this.propertyList.push(newProperty);
                console.log(newProperty);
                console.log(this.form);
            } else {
                this.propertyList[this.propertySelected] = newProperty;
            }
            this.initForm();
            this.propertySelected = undefined;
        }
    }

    async refreshList() {
        var result = await this._assetsService
            .getLands()
            .toPromise();

        this.propertyList = result.properties;
    }

    captureItemAction(itemAction: ItemPropertyAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.propertySelected = this.propertyList.indexOf(itemAction.data);
                this.initForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                this.propertyList.splice(this.propertyList.indexOf(itemAction.data), 1);
                break;
        }
    }
}
