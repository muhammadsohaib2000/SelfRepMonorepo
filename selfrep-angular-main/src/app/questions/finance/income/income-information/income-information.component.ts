import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {Dayjs} from "@node_modules/dayjs";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import { IncomeInformationAddModel, EmploymentStatus, IncomeInformationDto, IncomeServiceProxy, EmploymentInformationServiceProxy, EmpInfoType, Last3IncomesDto, Last3IncomesAddModel, IncomeSourceAddModel, OtherBenefitAddModel, SubscriptionServiceProxy, OtherBenefitDto, IncomeSourceDto, ConfigurationServiceProxy, GeneralInformationServiceProxy } from '../../../../../shared/service-proxies/service-proxies';
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { List } from 'lodash';
import { ActionType, ItemIncomeSourceAction } from './item-income-source/item-income-source.component';
import { ItemOtherBenefitAction } from './item-other-benefit/item-other-benefit.component';
import { ItemLast3IncomesAction } from './item-last-income/item-last-income.component';

@Component({
    selector: 'app-income-information',
    templateUrl: './income-information.component.html',
    styleUrls: ['./income-information.component.less']
})
export class IncomeInformationComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    incomeSourceList: IncomeSourceDto[] = [];
    otherBenefitList: OtherBenefitDto[] = [];
    last3IncomesList: Last3IncomesAddModel[] = [];
    incomeSourceSelected: number = undefined;
    otherBenefitSelected: number = undefined;
    last3IncomeSelected: number = undefined;

    form: FormGroup;
    incomeSourceForm: FormGroup;
    otherBenefitForm: FormGroup;
    last3IncomesForm: FormGroup;

    incomeInformation: IncomeInformationDto | undefined;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

    isRespondent: boolean = true;

    haveActiveOneTimeSubscription = false;

    get EmpTypeEmployee() {
        return EmploymentStatus._0;
    }

    get EmpTypeSelfEmployee() {
        return EmploymentStatus._1;
    }

    get EmpTypeNotEmployed() {
        return EmploymentStatus._2;
    }

    constructor(
        injector: Injector,
        private readonly incomeService: IncomeServiceProxy,
        private readonly employmentService: EmploymentInformationServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy,
        private readonly generalInformationService: GeneralInformationServiceProxy,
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

        const generalInformation = await this.generalInformationService.get().toPromise();

        if (generalInformation.id != undefined && generalInformation.id != null) {
            this.isRespondent = generalInformation?.appearAs == 'Respondent' ? true : false;
        }

        // check if previous data exists
        let existingData = await this.incomeService
            .get()
            .toPromise();

        this.incomeInformation = existingData;

        if (existingData.incomeSources != undefined)
            this.incomeSourceList = existingData.incomeSources;

        if (existingData.otherBenefits != undefined)
            this.otherBenefitList = existingData.otherBenefits;

        if (existingData.last3IncomesList != undefined)
            this.last3IncomesList = existingData.last3IncomesList;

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
        
        console.log('Is first time?', this.isFirstTime);
        var dat = new IncomeInformationDto();

        if (this.isFirstTime){
            //load name
            let employmentExistingData = this.isRespondent ? await this.employmentService.get(EmpInfoType._1).toPromise() : await this.employmentService.get(EmpInfoType._0).toPromise();
            
            if (employmentExistingData.userId){
                if (employmentExistingData.employmentTypeEmployeeId != null && employmentExistingData.employmentTypeEmployeeId != undefined){
                    if (existingData.userId) {
                        existingData.employmentStatus = EmploymentStatus._0;
                        existingData.employerName = employmentExistingData.employmentTypeEmployee.employerName;
                        existingData.employerAddress = employmentExistingData.employmentTypeEmployee.employerAddress;
                    }
                    dat.employmentStatus = EmploymentStatus._0;
                    dat.employerName = employmentExistingData.employmentTypeEmployee.employerName;
                    dat.employerAddress = employmentExistingData.employmentTypeEmployee.employerAddress;
                }
                if (employmentExistingData.employmentTypeSelfEmployedId != null && employmentExistingData.employmentTypeSelfEmployedId != undefined){
                    if (existingData.userId) {
                        existingData.employmentStatus = EmploymentStatus._1;
                        existingData.companyName = employmentExistingData.employmentTypeSelfEmployee.companyName;
                    }
                    dat.employmentStatus = EmploymentStatus._1;
                    dat.companyName = employmentExistingData.employmentTypeSelfEmployee.companyName;
                }
                if (employmentExistingData.employmentTypeNotEmployedId != null && employmentExistingData.employmentTypeNotEmployedId != undefined){
                    if (existingData.userId) {
                        existingData.employmentStatus = EmploymentStatus._2;
                    }
                    dat.employmentStatus = EmploymentStatus._2;
                }
            }
        }
        this.initForm(existingData.userId ? existingData : dat);
        this.initIncomeSourceForm();
        this.initOtherBenefitForm();
        this.initLast3incomesForm();
    }

    initForm(data?: IncomeInformationDto) {
        this.form = new FormGroup({
            employmentStatus: new FormControl<EmploymentStatus>({
                value: data ? data.employmentStatus : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            employerName: new FormControl<string>({
                value: data ? data.employerName : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            employerAddress: new FormControl<string>({
                value: data ? data.employerAddress : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            companyName: new FormControl<string>({
                value: data ? data.companyName : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            companyAddress: new FormControl<string>({
                value: data ? data.companyAddress : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            notEmployedSince: new FormControl<Dayjs>({
                value: data ? data.notEmployedSince : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            grossIncome: new FormControl<number>({
                value: data ? data.grossIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            imIndian: new FormControl<boolean>({
                value: data ? data.imIndian : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            incomeSources: this.isUpdate
            ?
            new FormControl<List<IncomeSourceDto>>({
                value: data ? data.incomeSources : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [])
            :
            new FormControl<List<IncomeSourceAddModel>>({
                value: data ? data.incomeSources : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [])
            ,
            otherBenefits: this.isUpdate
            ?
            new FormControl<List<OtherBenefitDto>>({
                value: data ? data.otherBenefits : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [])
            :
            new FormControl<List<OtherBenefitAddModel>>({
                value: data ? data.otherBenefits : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            last3IncomesList: new FormControl<List<Last3IncomesDto>>({
                value: data ? data.last3IncomesList : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
        });
    }

    initIncomeSourceForm(data?: IncomeSourceDto) {
        this.incomeSourceForm = new FormGroup({
            source: new FormControl<string>({
                value: data ? data.source : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            amount: new FormControl<number>({
                value: data ? data.amount : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
        });
    }

    initLast3incomesForm(data?: Last3IncomesAddModel) {
        this.last3IncomesForm = new FormGroup({
            years: new FormControl<string>({
                value: data ? data.years : "",
                disabled: (this.last3IncomesList.length === 3 && this.last3IncomeSelected == undefined) || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            amount: new FormControl<number>({
                value: data ? data.amount : undefined,
                disabled: (this.last3IncomesList.length === 3 && this.last3IncomeSelected == undefined) || this.mode == QuestionMode.readonly
            }, [Validators.required]),
        });
    }

    initOtherBenefitForm(data?: OtherBenefitDto) {
        this.otherBenefitForm = new FormGroup({
            item: new FormControl<string>({
                value: data ? data.item : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            details: new FormControl<string>({
                value: data ? data.details : "",
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            yearlyMarketValue: new FormControl<number>({
                value: data ? data.yearlyMarketValue : undefined,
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

    private async doSaveAndExit() {

    }

    private async doNext() {
        console.log('Next');
        if (this.isFirstTime) {
            const result = await this.save();
            console.log('result>>');
            console.log(result);
            if (result) {
                this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async save() {
        this.form.value.incomeSources = this.incomeSourceList;
        this.form.value.otherBenefits = this.otherBenefitList;
        this.form.value.last3IncomesList = this.last3IncomesList;

        console.log('this.form.valid>> ', this.form.valid);
        console.log('this.form>>');
        console.log(this.form.value);
        if (this.form.valid) {

            if (this.isUpdate) {
                const model = new IncomeInformationDto ({
                    id: this.elementId,
                    userId: this.elementUserId,
                    employmentStatus: (this.form.value.employmentStatus as EmploymentStatus),
                    employerName: (this.form.value.employerName as string),
                    employerAddress: (this.form.value.employerAddress as string),
                    companyName: (this.form.value.companyName as string),
                    companyAddress: (this.form.value.companyAddress as string),
                    notEmployedSince: (this.form.value.notEmployedSince as Dayjs),
                    grossIncome: (this.form.value.grossIncome as number),
                    imIndian: (this.form.value.imIndian as boolean),
                    incomeSources: (this.form.value.incomeSources as Array<IncomeSourceDto | any>),
                    otherBenefits: (this.form.value.otherBenefits as Array<OtherBenefitDto | any>),
                    last3IncomesList: (this.form.value.last3IncomesList as Array<Last3IncomesDto | any>),
                });
                let result = await this.incomeService.update(model).toPromise();
                abp.notify.success(this.l('SavedSuccessfully'));
                return !!result?.userId;
            } else {
                const model = new IncomeInformationAddModel ({
                    employmentStatus: (this.form.value.employmentStatus as EmploymentStatus),
                    employerName: (this.form.value.employerName as string),
                    employerAddress: (this.form.value.employerAddress as string),
                    companyName: (this.form.value.companyName as string),
                    companyAddress: (this.form.value.companyAddress as string),
                    notEmployedSince: (this.form.value.notEmployedSince as Dayjs),
                    grossIncome: (this.form.value.grossIncome as number),
                    imIndian: (this.form.value.imIndian as boolean),
                    incomeSources: (this.form.value.incomeSources as Array<IncomeSourceAddModel>),
                    otherBenefits: (this.form.value.otherBenefits as Array<OtherBenefitAddModel>),
                    last3IncomesList: (this.form.value.last3IncomesList as Array<Last3IncomesDto>),
                });
                let result = await this.incomeService.create(model).toPromise();
                abp.notify.success(this.l('SavedSuccessfully'));
                return !!result?.userId;
            }
        }
    }

    captureIncomeSourceItemAction(itemAction: ItemIncomeSourceAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.incomeSourceSelected = this.incomeSourceList.indexOf(itemAction.data);
                this.initIncomeSourceForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                this.incomeSourceList.splice(this.incomeSourceList.indexOf(itemAction.data), 1);
                break;
        }
    }

    captureOtherBenefitItemAction(itemAction: ItemOtherBenefitAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.otherBenefitSelected = this.otherBenefitList.indexOf(itemAction.data);
                this.initOtherBenefitForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                this.otherBenefitList.splice(this.otherBenefitList.indexOf(itemAction.data), 1);
                break;
        }
    }

    captureLast3incomeItemAction(itemAction: ItemLast3IncomesAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.last3IncomeSelected = this.last3IncomesList.indexOf(itemAction.data);
                this.initLast3incomesForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                this.last3IncomesList.splice(this.last3IncomesList.indexOf(itemAction.data), 1);
                this.form.patchValue({
                    last3IncomesList: this.last3IncomesList
                });
                this.initLast3incomesForm();
                break;
        }
    }

    addIncomeSource() {
        if (this.incomeSourceForm.valid) {
            const newIncomeSource: IncomeSourceDto = new IncomeSourceDto ({
                id: -1,
                source: (this.incomeSourceForm.value.source as string),
                amount: (this.incomeSourceForm.value.amount as number),
            });

            if (this.incomeSourceSelected == undefined) {
                this.incomeSourceList.push(newIncomeSource);
                console.log(newIncomeSource);
                console.log(this.incomeSourceForm);
            } else {
                newIncomeSource.id = this.incomeSourceList[this.incomeSourceSelected].id, 
                this.incomeSourceList[this.incomeSourceSelected] = newIncomeSource;
            }
            this.initIncomeSourceForm();
            this.incomeSourceSelected = undefined;
        }
    }

    addOtherBenefit() {
        if (this.otherBenefitForm.valid) {
            const newOtherBenefit: OtherBenefitDto = new OtherBenefitDto({
                id: -1,
                item: (this.otherBenefitForm.value.item as string),
                details: (this.otherBenefitForm.value.details as string),
                yearlyMarketValue: (this.otherBenefitForm.value.yearlyMarketValue as number),
            });

            if (this.otherBenefitSelected == undefined) {
                this.otherBenefitList.push(newOtherBenefit);
                console.log(newOtherBenefit);
                console.log(this.otherBenefitForm);
            } else {
                newOtherBenefit.id = this.otherBenefitList[this.otherBenefitSelected].id;
                this.otherBenefitList[this.otherBenefitSelected] = newOtherBenefit;
            }
            this.initOtherBenefitForm();
            this.otherBenefitSelected = undefined;
        }
    }

    addIncome(){
        if (this.last3IncomesForm.valid) {
            const newLastIncome = new Last3IncomesAddModel({
                years: (this.last3IncomesForm.value.years as string),
                amount: (this.last3IncomesForm.value.amount as number),
            });
            if (this.last3IncomeSelected == undefined) {
                this.last3IncomesList.push(newLastIncome);
            } else {
                this.last3IncomesList[this.last3IncomeSelected] = newLastIncome;
            }
            this.form.patchValue({
                last3IncomesList: this.last3IncomesList
            });
            this.initLast3incomesForm();
            this.last3IncomeSelected = undefined;
        }
    }

}

