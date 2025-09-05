import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    ChildDecisions,
    ChildResponsibleAddModelDto,
    ChildResponsibleDetails,
    ChildResponsibleDto,
    ChildSupportServiceProxy,
    ChildrenInformationDto,
    ChildrenInformationServiceProxy,
    ConfigurationServiceProxy,
    DecisionType,
    SubscriptionServiceProxy,
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../question-footer/question-footer.component';
import { Subscription } from 'rxjs';
import { List } from 'lodash';
import { Dayjs } from 'dayjs';
import { ChildSupportDecisionAction } from './child-support-decision/child-support-decision.component';
import { MatRadioChange } from '@angular/material/radio';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { ActionType, ItemChildExpenseAction } from './child-support-expense/child-support-expense.component';
import * as dayjs from 'dayjs';

type ChildDecisionsDto = Omit<ChildDecisions, 'id' | 'childResponsible'>;
export type ChildResponsibleDetailsDto = Omit<ChildResponsibleDetails, 'childResponsible'>;

@Component({
    selector: 'app-child-support',
    templateUrl: './child-support.component.html',
    styleUrls: ['./child-support.component.less']
})
export class ChildSupportComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;

    form: FormGroup;
    childDecisionForm: FormGroup;
    expensesForm: FormGroup;

    subscriptions: Subscription[] = [];
    childExpenses: ChildResponsibleDetailsDto[] = [];
    expenseSelected: number = undefined;
    children: ChildrenInformationDto[] = [];

    personIncareValue: string = '';
    respondentValue: string = '';
    arrearsValue: string = '';
    calculationValue: boolean | undefined;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    elementUserId = -1;
    resultElementId = -1;

    iamTheChildFlag = false;

    constructor(
        injector: Injector,
        private readonly _childSupportService: ChildSupportServiceProxy,
        private readonly _childrenService: ChildrenInformationServiceProxy,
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
        const result = await this._childSupportService.getChildResponsible().toPromise();
        this.children = await this._childrenService.getAll().toPromise();

        console.log(result);

        this.resultElementId = result.userId ? result.id : -1;
        this.elementUserId =  result.userId ? result.userId : -1;

        this.iamTheChildFlag = result.userId ? result.iamTheChild : false;

        if(result.childRespDetails)
            this.childExpenses = result.childRespDetails;

        this.isUpdate = result.id > 0 ? true : false;
        
        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }    
        
        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        this.initExpensesForm();

        if(!this.isUpdate){
            this.initForm();
            this.initChildDecisionForm();
        } else {
            this.initForm(result);

            if(result.childBirthdate && this.mode == QuestionMode.edit) this.form.get('childBirthdate').enable();

            const [details] = result.childDecisionsDetails;
            if(details){
                this.initChildDecisionForm(details);
            }

            const guardianMap = {
                parentOrGuardian: result.parentOrGuardian,
                iamApplyingToGuardian: result.iamApplyingToGuardian,
                personInCare: result.personInCare,
                iamTheChild: result.iamTheChild
            };

            const guardianValue = Object.entries(guardianMap).find(([_, value]) => value);
            if(guardianValue) this.personIncareValue = guardianValue[0];

            const respondentMap = {
                respondentResponsed: result.respondentResponsed,
                respondentNotResponsed: result.respondentNotResponsed,
            };

            const respondentValue = Object.entries(respondentMap).find(([_, value]) => value);
            if(respondentValue) this.respondentValue = respondentValue[0];

            this.calculationValue = result.attachedCalculations;

            const arrearsValue = result.doNotAskCourtReduceArrears ? 'doNotAskCourtReduceArrears' : 'askCourtReduceArrears';
            this.arrearsValue = arrearsValue;
        }


    }

    initForm(data?: ChildResponsibleDto) {
        this.form = new FormGroup({
            id: new FormControl<number>({
                value: this.resultElementId,
                disabled: true
            }, []),
            userId: new FormControl<number>({
                value: this.elementUserId,
                disabled: true
            }, []),
            parentOrGuardian: new FormControl<boolean>({
                value: data ? data.parentOrGuardian : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            iamApplyingToGuardian: new FormControl<boolean>({
                value: data ? data.iamApplyingToGuardian : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            childRelationship: new FormControl<string>({
                value: data ? data.childRelationship : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            parentingTime: new FormControl<string>({
                value: data ? data.parentingTime : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            conditionsToParentTime: new FormControl<string>({
                value: data ? data.conditionsToParentTime : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            conditionsToRespondentTime: new FormControl<string>({
                value: data ? data.conditionsToRespondentTime : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            personInCare: new FormControl<boolean>({
                value: data ? data.personInCare : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            iamTheChild: new FormControl<boolean>({
                value: data ? data.iamTheChild : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            childBirthdate: new FormControl<Dayjs>({
                value: data ? dayjs(data.childBirthdate) : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            supportOrderDate: new FormControl<Dayjs>({
                value: data ? data.supportOrderDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            financialChanged: new FormControl<boolean>({
                value: data ? data.financialChanged : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            financialChanges: new FormControl<string>({
                value: data ? data.financialChanges : '',
                disabled: data ? !data.financialChanged : true
            }, []),
            respondentFinancialChanged: new FormControl<boolean>({
                value: data ? data.respondentFinancialChanged : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            respondentFinancialChanges: new FormControl<string>({
                value: data ? data.respondentFinancialChanges : '',
                disabled: data ? !data.respondentFinancialChanged : true
            }, []),
            specialExpenseChanged: new FormControl<boolean>({
                value: data ? data.specialExpenseChanged : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            specialExpenseChanges: new FormControl<string>({
                value: data ? data.specialExpenseChanges : '',
                disabled: data ? !data.specialExpenseChanged : true
            }, []),
            childrenLiveAsFollow: new FormControl<boolean>({
                value: data ? data.childrenLiveAsFollow : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            childrenLiveDetails: new FormControl<string>({
                value: data ? data.childrenLiveDetails : '',
                disabled: data ? !data.childrenLiveAsFollow : true
            }, []),
            otherChanges: new FormControl<boolean>({
                value: data ? data.otherChanges : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            otherDetails: new FormControl<string>({
                value: data ? data.otherDetails : '',
                disabled: data ? !data.otherChanges : true
            }, []),
            childrenBestInterest: new FormControl<string>({
                value: data ? data.childrenBestInterest : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            childRespDetails: new FormControl<List<ChildResponsibleDetails>>({
                value: data ? data.childRespDetails : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            childDecisionsDetails: new FormControl<List<ChildDecisions>>({
                value: data ? data.childDecisionsDetails : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            iWantFinancialFromRespondent: new FormControl<boolean>({
                value: data ? data.iWantFinancialFromRespondent : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            financialRequestDate: new FormControl<Dayjs>({
                value: data ? data.financialRequestDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            respondentResponsed: new FormControl<boolean>({
                value: data ? data.respondentResponsed : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            respondentNotResponsed: new FormControl<boolean>({
                value: data ? data.respondentNotResponsed : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            guessIncome: new FormControl<number>({
                value: data ? data.guessIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            iKnowFactsRespondent: new FormControl<boolean>({
                value: data ? data.iKnowFactsRespondent : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            factsDetails: new FormControl<string>({
                value: data ? data.factsDetails : '',
                disabled: data ? !data.iKnowFactsRespondent : true
            }, []),
            unpaidDate: new FormControl<Dayjs>({
                value: data ? data.unpaidDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            unpaidAmount: new FormControl<number>({
                value: data ? data.unpaidAmount : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            attachedCalculations: new FormControl<boolean>({
                value: data ? data.attachedCalculations : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            childSupportStart: new FormControl<Dayjs>({
                value: data ? data.childSupportStart : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            otherInformation: new FormControl<string>({
                value: data ? data.otherInformation : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            expensesDetail: new FormControl<string>({
                value: data ? data.expensesDetail : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            doNotAskCourtReduceArrears: new FormControl<boolean>({
                value: data ? data.doNotAskCourtReduceArrears : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            askCourtReduceArrears: new FormControl<boolean>({
                value: data ? data.askCourtReduceArrears : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            arrearsAmount: new FormControl<number>({
                value: data ? data.arrearsAmount : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            arrearsDetails: new FormControl<string>({
                value: data ? data.arrearsDetails : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            proposePayingArrearsRate: new FormControl<number>({
                value: data ? data.proposePayingArrearsRate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
        });
    }

    initChildDecisionForm(data?: ChildDecisionsDto) {
        this.childDecisionForm = new FormGroup({
            placeOfResidence: new FormControl<DecisionType>({
                value: data ? data.placeOfResidence : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            education: new FormControl<DecisionType>({
                value: data ? data.education : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            extracurricular: new FormControl<DecisionType>({
                value: data ? data.extracurricular : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            cultural: new FormControl<DecisionType>({
                value: data ? data.cultural : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            spiritual: new FormControl<DecisionType>({
                value: data ? data.spiritual : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            associated: new FormControl<DecisionType>({
                value: data ? data.associated : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            shouldWork: new FormControl<DecisionType>({
                value: data ? data.shouldWork : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            healthRelated: new FormControl<DecisionType>({
                value: data ? data.healthRelated : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            consent: new FormControl<DecisionType>({
                value: data ? data.consent : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            answerToNotice: new FormControl<DecisionType>({
                value: data ? data.answerToNotice : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            legalProceeding: new FormControl<DecisionType>({
                value: data ? data.legalProceeding : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            temporaryPerson: new FormControl<DecisionType>({
                value: data ? data.temporaryPerson : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            receiveAnyService: new FormControl<DecisionType>({
                value: data ? data.receiveAnyService : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            other: new FormControl<DecisionType>({
                value: data ? data.other : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            otherDetails: new FormControl<string>({
                value: data ? data.otherDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
        });
    }

    initExpensesForm(data?: ChildResponsibleDetailsDto) {
        this.expensesForm = new FormGroup({
            childrenId: new FormControl<number>({
                value: data ? data.childrenId : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            caregiver: new FormControl<number>({
                value: data ? data.caregiver : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            parentCare: new FormControl<number>({
                value: data ? data.parentCare : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            medicalInsurance: new FormControl<number>({
                value: data ? data.medicalInsurance : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            health: new FormControl<number>({
                value: data ? data.health : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            primarySchool: new FormControl<number>({
                value: data ? data.primarySchool : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            postSecondarySchool: new FormControl<number>({
                value: data ? data.postSecondarySchool : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            extracurricular: new FormControl<number>({
                value: data ? data.extracurricular : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
        });
    }

    async captureAction(action: FooterActionType) {
        switch (action) {
            case FooterActionType.SaveAndExit: {
                await this.save();
                break;
            }
            case FooterActionType.Previous: {
                await this.doPrevious();
                break;
            }
        }
    }

    private async save() {
        if (this.isFirstTime) {
            try {
                this.form.value.childDecisionsDetails = [this.childDecisionForm.value];
                this.form.value.childRespDetails = this.childExpenses;
                if (!this.form.get('iamTheChild')?.value) {
                    this.form.patchValue({ childBirthdate: null });
                }
                if(this.form.valid){
                    if (this.isUpdate) {
                        await this._childSupportService.updateChildResponsible(this.form.value).toPromise();
                    } else {
                        await this._childSupportService.createChildResponsible(this.form.value).toPromise();
                    }
                    abp.notify.success(this.l('SavedSuccessfully'));
                    console.log()
                    this.ngOnInit();
                } else {
                    abp.notify.error( 'The form is invalid');
                }

            } catch (error) {
                abp.notify.error( 'There was an error creating the resource');
            }
        }
    }

    private async doPrevious() {
        this.action.emit(StepAction.Previous);
    }

    setDecision(event: ChildSupportDecisionAction){
        const { field, value } = event;

        this.childDecisionForm.patchValue({
            [field]: Number(value)
        });
    }

    onGuardianChange(event: MatRadioChange){
        if(event.value === 'iamTheChild'){
            this.iamTheChildFlag = true;
        } else {
            this.iamTheChildFlag = false;
        }

        this.personIncareValue = event.value;

        this.form.patchValue({
            parentOrGuardian: false,
            iamApplyingToGuardian: false,
            personInCare: false,
            iamTheChild : false,
            [event.value]: true
        });
    }

    onCheckChanged(event: MatCheckboxChange){
        const fieldName = event.source.name;
        const isChecked = event.checked;

        const fieldsMap = {
            financialChanged: 'financialChanges',
            respondentFinancialChanged: 'respondentFinancialChanges',
            childrenLiveAsFollow: 'childrenLiveDetails',
            otherChanges: 'otherDetails',
            specialExpenseChanged: 'specialExpenseChanges',
        };

        const field = fieldsMap[fieldName];

        if(isChecked){
            this.form.get(field).enable();
        } else {
            this.form.get(field).disable();
        }
    }

    
    captureIncomeSourceItemAction(itemAction: ItemChildExpenseAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.expenseSelected = this.childExpenses.indexOf(itemAction.data);
                this.initExpensesForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                this.childExpenses.splice(this.childExpenses.indexOf(itemAction.data), 1);
                break;
        }
    }

    addExpense(){
        if (this.expensesForm.valid) {
            const newExpense = this.expensesForm.value;

            if (this.expenseSelected == undefined) {
                this.childExpenses.push(newExpense);
            } else {
                this.childExpenses[this.expenseSelected] = newExpense;
            }
            this.initExpensesForm();
            this.expenseSelected = undefined;
        }
    }

    onRespondentChange(event: MatRadioChange){
        const value =  event.value === 'respondentResponsed' ? true : false;

        this.respondentValue = event.value;
        
        this.form.patchValue({
            respondentResponsed: value,
            respondentNotResponsed: !value,
        });
    }

    onFactsChange(event: MatCheckboxChange){
        const isChecked = event.checked;
        
        if(isChecked){
            this.form.get('factsDetails').enable();
        } else {
            this.form.get('factsDetails').disable();
        }
    }

    onCalculationChange(event: MatRadioChange){
        this.calculationValue = event.value;

        this.form.patchValue({
            attachedCalculations: event.value
        });
    }

    onArrearsChange(event: MatRadioChange){
        if(!['askCourtReduceArrears','doNotAskCourtReduceArrears'].includes(event.value)) return;
            
        const value = event.value === 'askCourtReduceArrears' ? true : false;

        this.arrearsValue = event.value;

        this.form.patchValue({
            askCourtReduceArrears: value,
            doNotAskCourtReduceArrears: !value,
        });
    }
}
