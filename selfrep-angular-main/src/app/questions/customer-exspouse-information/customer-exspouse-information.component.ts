import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "@node_modules/dayjs";
import {FooterActionType} from "../question-footer/question-footer.component";
import { QuestionMode, StepAction} from "../../forms/forms.component";
import {ConfigurationServiceProxy, ExSpouseInformationDto, ExSpouseInformationServiceProxy, SubscriptionServiceProxy} from "../../../shared/service-proxies/service-proxies";
import {ActionType, ItemExSpouseAction} from "./item-ex-spouse/item-ex-spouse.component";
import {NavigationStart, Router} from '@angular/router';

@Component({
    selector: 'app-customer-exspouse-information',
    templateUrl: './customer-exspouse-information.component.html',
    styleUrls: ['./customer-exspouse-information.component.less']
})
export class CustomerExspouseInformationComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();
    @Output() updateParentResidence = new EventEmitter<void>();
    @Output() updateCustomerFormerSpouse = new EventEmitter<void>();
    @Output() busy = new EventEmitter<boolean>();

    hasEx?: boolean = false;

    isFirstTime = true;
    exSpouseList: ExSpouseInformationDto[] = [];

    marriedToExSpouse?: boolean;

    form: FormGroup;
    formNo: FormGroup;
    formYes: FormGroup;
    hasChild: boolean = undefined;   
    
    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;

    elementSelected: number = undefined;

    constructor(
        injector: Injector,
        router: Router,
        private readonly _exSpouseService: ExSpouseInformationServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy
    ) {
        super(injector);
        // router.events.forEach((event) => {
        //     if (event instanceof NavigationStart) {
        //         if (this.mode == QuestionMode.edit && this.isFirstTime) {
        //             if (this.exSpouseList.length > 0) {
        //                 this.exSpouseList.forEach(element => {
        //                     this.deleteExSpouse(element.id);
        //                 });
        //             }
        //         }
        //     }
        // });
    }

    get todayDate() {
        let currDate = new Date();
        currDate.setUTCHours(5, 0, 0);        
        return currDate;
    }

    async ngOnInit() {
        // check onetime subscription
        this.haveActiveOneTimeSubscription = await this.subscriptionServiceProxy
        .haveActiveOneTimeSubscription()
        .toPromise();
        const isFormCompleted = await this.configurationService.getIsFormsCompleted().toPromise();

        // check if previous data exists
        this.exSpouseList = await this._exSpouseService
            .getAll()
            .toPromise();

        console.log('Ex-Spouse list', this.exSpouseList);
        this.exSpouseList = this.exSpouseList.filter(e => e.birthName !== '_');

        this.isUpdate = this.exSpouseList.length > 0 ? true : false;

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        this.initForm();
    }

    initForm(data?: ExSpouseInformationDto) {
        this.marriedToExSpouse = undefined;
        this.hasChild = undefined;
        this.form = new FormGroup({
            birthName: new FormControl<string>({
                value: data ? data.birthName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            priorName: new FormControl<string>({
                value: data ? data.priorName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            haveChild: new FormControl<boolean>({
                value: data ? data.haveChild : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            marriedToExSpouse: new FormControl<boolean>({
                value: data ? data.married : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            address: new FormControl<string>({
                value: data ? data.address : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            })
        });

        this.busy.emit(false);
    }

    initNoForm(data?: ExSpouseInformationDto) {
        this.marriedToExSpouse = false;
        this.formNo = new FormGroup({
            noLivingTogether: new FormControl<Dayjs>({
                value: data ? data.startedLivingTogether : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [!this.marriedToExSpouse ? Validators.required : null]),
            noSeparationDate: new FormControl<Dayjs>({
                value: data ? data.separationDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            noStillLiveTogether: new FormControl<boolean>({
                value: data ? data.stillLivingTogether : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            noNeverLivedTogether: new FormControl<boolean>({
                value: data ? data.neverLivedTogether : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required])
        });

        this.busy.emit(false);
    }

    initYesFrom(data?: ExSpouseInformationDto) {
        this.marriedToExSpouse = true;
        this.formYes = new FormGroup({
            yesMarriageDate: new FormControl<Dayjs>({
                value: data ? data.dateOfMarriage : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [this.marriedToExSpouse ? Validators.required : null]),
            yesMarriageCity: new FormControl<string>({
                value: data ? data.marriageCityOrTown : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [this.marriedToExSpouse ? Validators.required : null]),
            yesSeparationDate: new FormControl<Dayjs>({
                value: data ? data.separationDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required])
        });

        this.busy.emit(false);
    }

    toggleMarriedToExSpouse() {
        this.form.value.marriedToExSpouse ? this.initYesFrom() : this.initNoForm();
        this.marriedToExSpouse = this.form.value.marriedToExSpouse;
    }

    toggleHasChild(value: boolean) {
        this.hasChild = value;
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

    private async doNext() {
        console.log('Ex-Spouse information', 'Next');
        if (this.isFirstTime) {
            const result = await this.save();
            console.log('EX SAVE RESULT', result);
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
        this.busy.emit(true);

        if (this.exSpouseList.length == 0) {
            this.exSpouseList.push(new ExSpouseInformationDto({
                married: false,
                dateOfMarriage: undefined,
                marriageCityOrTown: '',
                separationDate: undefined,
                birthName: '_',
                priorName: '',
                haveChild: false,
                startedLivingTogether: undefined,
                address: '',
                userId: this.appSession.userId,
                id: -1,
                stillLivingTogether: false,
                neverLivedTogether: false
            }));
            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        let result = (this.isUpdate ? await this._exSpouseService.update(this.exSpouseList).toPromise() : await this._exSpouseService.create(this.exSpouseList).toPromise());
        
        this.busy.emit(false);

        this.updateCustomerFormerSpouse.emit();
        this.updateParentResidence.emit();        
        return result;
    }

    addExSpouse() {
        if (this.form.valid) {
            if (this.marriedToExSpouse && this.formYes.valid) {
                let newElement = new ExSpouseInformationDto({
                    married: (this.form.value.marriedToExSpouse as boolean),
                    dateOfMarriage: (this.formYes.value.yesMarriageDate as Dayjs),
                    marriageCityOrTown: (this.formYes.value.yesMarriageCity as string),
                    separationDate: (this.formYes.value.yesSeparationDate as Dayjs),
                    birthName: (this.form.value.birthName as string),
                    priorName: (this.form.value.priorName as string),
                    haveChild: (this.form.value.haveChild as boolean),
                    startedLivingTogether: undefined,
                    address: this.form.value.address as string,
                    userId: this.appSession.userId,
                    id: -1,
                    stillLivingTogether: false,
                    neverLivedTogether: false,
                });

                if (this.elementSelected == undefined) {
                    if (this.exSpouseList.length == 0) {
                        this.exSpouseList.push(newElement);  
                    }
                } else {
                    this.exSpouseList[this.elementSelected] = newElement;
                }
            } else {
                let newElement =  new ExSpouseInformationDto({
                    married: (this.form.value.marriedToExSpouse as boolean),
                    dateOfMarriage: undefined,
                    marriageCityOrTown: undefined,
                    separationDate: (this.formNo.value.noSeparationDate as Dayjs),
                    birthName: (this.form.value.birthName as string),
                    priorName: (this.form.value.priorName as string),
                    haveChild: (this.form.value.haveChild as boolean),
                    startedLivingTogether: this.formNo.value.noLivingTogether as Dayjs,
                    address: this.form.value.address as string,
                    userId: this.appSession.userId,
                    id: -1,
                    stillLivingTogether: (this.formNo.value.noStillLiveTogether as boolean),
                    neverLivedTogether: (this.formNo.value.noNeverLivedTogether as boolean),
                });
                if (this.elementSelected == undefined) {
                    this.exSpouseList.push(newElement);                   
                } else {
                    this.exSpouseList[this.elementSelected] = newElement;
                }
            }
        }
        this.initForm();
        this.elementSelected = undefined;
    }


    async refreshList() {
        this.exSpouseList = await this._exSpouseService.getAll().toPromise();
    }

    deleteExSpouse(ex: ExSpouseInformationDto) {
        this.exSpouseList.splice(this.exSpouseList.indexOf(ex), 1);
    }

    captureItemAction(itemAction: ItemExSpouseAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.exSpouseList.indexOf(itemAction.data);
                this.initForm(itemAction.data);
                itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                this.toggleHasChild(itemAction.data.haveChild);
                break;
            case ActionType.delete:
                this.deleteExSpouse(itemAction.data);
                break;
        }
    }
}
