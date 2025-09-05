import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {MonthlyDeductionsDto, FinancialExpensesServiceProxy, MonthlyDeductionsAddDto, SubscriptionServiceProxy, ConfigurationServiceProxy} from "../../../../../shared/service-proxies/service-proxies";
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { ActionType, ItemMonthlyDeductionsAction } from './item-monthly-automatic-deductions/item-monthly-automatic-deductions.component';

@Component({
    selector: 'app-expenses-monthly-automatic-deductions',
    templateUrl: './expenses-monthly-automatic-deductions.component.html',
    styleUrls: ['./expenses-monthly-automatic-deductions.component.less']
})
export class ExpensesMonthlyAutomaticDeductionsComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    monthlyDeductionsList: MonthlyDeductionsDto[] = [];

    monthlyDeductionsForm: FormGroup;

    monthlyAutomaticDeductionsExpensesOptions: string[] = [];

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    elementSelected: number = undefined;

    constructor(
        injector: Injector,
        private readonly financialExpensesService: FinancialExpensesServiceProxy,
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
        this.monthlyDeductionsList = await this.financialExpensesService
            .getMonthlyDeductionsByUserId(this.appSession.userId)
            .toPromise();

        console.log('Expenses List', this.monthlyDeductionsList);
        this.monthlyDeductionsList = this.monthlyDeductionsList.filter(e => e.expense !== '_');
        this.isUpdate = this.monthlyDeductionsList.length > 0 ? true : false;
        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        console.log('Expense First time', this.isFirstTime); // TODO: Remove log

        console.log('Is first time?', this.isFirstTime);
        this.initForm();
        this.initExpenseOptions();
    }

    initExpenseOptions() {
        this.monthlyAutomaticDeductionsExpensesOptions = ['CPP contributions', 'EI premiums', 'Income taxes', 'Employee pension contributions', 'Union dues' ];
    }

    initForm(data?: MonthlyDeductionsDto) {
        this.monthlyDeductionsForm = new FormGroup({
            expense: new FormControl<string>({
                value: data ? data.expense : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            value: new FormControl<number>({
                value: data ? data.value : undefined,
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
        console.log('Monthly Deductions', 'Save and Exit');
    }

    private async doNext() {
        console.log('Monthly Deductions', 'Next');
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
        if (this.monthlyDeductionsList.length == 0) {
            this.monthlyDeductionsList.push(new MonthlyDeductionsDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        
        if (this.isUpdate) {
            return await this.financialExpensesService.updateMonthlyDeductions(this.monthlyDeductionsList).toPromise();
        } else {
            return await this.financialExpensesService.createMonthlyDeductions(this.monthlyDeductionsList).toPromise();
        }
    }

    addExpense() {
        console.log("here!!!");
        if (this.monthlyDeductionsForm.valid) {          
            let newElement = new MonthlyDeductionsDto({
                expense: (this.monthlyDeductionsForm.value.expense as string),
                value: (this.monthlyDeductionsForm.value.value as number),
                userId: this.appSession.userId,
                id: -1
            });

            if (this.elementSelected == undefined) {
                this.monthlyDeductionsList.push(newElement);                   
            } else {
                this.monthlyDeductionsList[this.elementSelected].expense = newElement.expense;
                this.monthlyDeductionsList[this.elementSelected].value = newElement.value;
            }
        }
        this.initForm();
        this.elementSelected = undefined;
    }

    async refreshList() {
        this.monthlyDeductionsList = await this.financialExpensesService
        .getMonthlyDeductionsByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: MonthlyDeductionsDto) {
        this.monthlyDeductionsList.splice(this.monthlyDeductionsList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemMonthlyDeductionsAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.monthlyDeductionsList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

