import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {OtherExpensesDto, FinancialExpensesServiceProxy, OtherExpensesAddModel, SubscriptionServiceProxy, ConfigurationServiceProxy, GeneralInformationServiceProxy} from "../../../../../shared/service-proxies/service-proxies";
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { ActionType, ItemOtherExpensesAction } from './item-other-expenses/item-other-expenses.component';

@Component({
    selector: 'app-expenses-other-expenses',
    templateUrl: './expenses-other-expenses.component.html',
    styleUrls: ['./expenses-other-expenses.component.less']
})
export class ExpensesOtherExpensesComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    otherExpensesList: OtherExpensesDto[] = [];

    otherExpensesForm: FormGroup;

    othersExpensesOptions: string[] = []; 

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    elementSelected: number = undefined;

    region: string = '';

    constructor(
        injector: Injector,
        private readonly financialExpensesService: FinancialExpensesServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private _generalService: GeneralInformationServiceProxy,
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
        this.otherExpensesList = await this.financialExpensesService
            .getOtherExpensesByUserId(this.appSession.userId)
            .toPromise();
        
        this._generalService.getByUserId(abp.session.userId).subscribe((response) => {
            this.region = response.provinceOrStateOfResidence;

            console.log('Expenses List', this.otherExpensesList);
            this.otherExpensesList = this.otherExpensesList.filter(e => e.expense !== '_');
            this.isUpdate = this.otherExpensesList.length > 0 ? true : false;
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
        });
    }

    initExpenseOptions() {
        this.othersExpensesOptions = ['Life insurance premiums', 'RRSP/RESP withdrawals', 'Vacations', 'School fees and supplies', 'Clothing for children', 'Children\'s activities', 'Summer camp expenses', 'Debt payments', 'Support paid for other children'];

        if (this.region == 'NB')
            this.othersExpensesOptions = ['Life insurance', 'Medicine', 'Health Insurance', 'Support for Others', 'Children’s allowances', 'Educational expenses', 'Babysitting and daycare', 'Children’s extracurricular activities', 'Gifts', 'Vacations', 'Entertainment & recreation'];
       
        if (this.region == 'NL')
            this.othersExpensesOptions = ['RRSP contributions', 'RESP contributions', 'Credit card payments', 'Payments on loans/lines of credit', 'Support paid in any other case(s)', 'Banking/Legal/Accounting expenses', 'Charitable donations (eg. church)'];
          
    }

    initForm(data?: OtherExpensesDto) {
        this.otherExpensesForm = new FormGroup({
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
        console.log('Other Expenses Costs', 'Save and Exit');
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                this.ngOnInit()
            } else return;
        }
    }

    private async doNext() {
        console.log('Other Expenses Costs', 'Next');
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
        if (this.otherExpensesList.length == 0) {
            this.otherExpensesList.push(new OtherExpensesDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
               
        if (this.isUpdate) {
            return await this.financialExpensesService.updateOtherExpenses(this.otherExpensesList).toPromise(); 
        } else {
            return await this.financialExpensesService.createOtherExpenses(this.otherExpensesList).toPromise();
        }
    }

    addExpense() {
        if (this.otherExpensesForm.valid) {           
            let newElement = new OtherExpensesDto({
                    expense: (this.otherExpensesForm.value.expense as string),
                    value: (this.otherExpensesForm.value.value as number),
                    userId: this.appSession.userId,
                    id: -1
                }); 
                
                if (this.elementSelected == undefined) {
                    this.otherExpensesList.push(newElement);                   
                } else {
                    this.otherExpensesList[this.elementSelected].expense = newElement.expense;
                    this.otherExpensesList[this.elementSelected].value = newElement.value;
                } 
            }
            this.initForm();
            this.elementSelected = undefined;
    }

    async refreshList() {
        this.otherExpensesList = await this.financialExpensesService
        .getOtherExpensesByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: OtherExpensesDto) {
        this.otherExpensesList.splice(this.otherExpensesList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemOtherExpensesAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.otherExpensesList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

