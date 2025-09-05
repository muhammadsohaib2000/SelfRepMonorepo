import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {PersonalExpensesDto, FinancialExpensesServiceProxy, PersonalExpensesAddModel, GeneralInformationServiceProxy, SubscriptionServiceProxy, ConfigurationServiceProxy} from '@shared/service-proxies/service-proxies';
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { Router } from '@angular/router';
import { ActionType, ItemPersonalExpensesAction } from './item-personal-expenses/item-personal-expenses.component';

@Component({
    selector: 'app-expenses-personal-expenses',
    templateUrl: './expenses-personal-expenses.component.html',
    styleUrls: ['./expenses-personal-expenses.component.less']
})
export class ExpensesPersonalExpensesComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    personalExpensesList: PersonalExpensesDto[] = [];

    //form: FormGroup;

    personalExpensesForm: FormGroup;

    personalExpensesOptions: string[] = [];

    region: string = '';

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    elementSelected: number = undefined;

    constructor(
        injector: Injector,        
        private readonly financialExpensesService: FinancialExpensesServiceProxy,
        private _generalService: GeneralInformationServiceProxy,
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
        this.personalExpensesList = await this.financialExpensesService
            .getPersonalExpensesByUserId(this.appSession.userId)
            .toPromise();

            this._generalService.getByUserId(abp.session.userId).subscribe((response) => {
                this.region = response.provinceOrStateOfResidence;               

                console.log('Expenses List', this.personalExpensesList);
                this.personalExpensesList = this.personalExpensesList.filter(e => e.expense !== '_');
                this.isUpdate = this.personalExpensesList.length > 0 ? true : false;
                if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
                    this.isFirstTime = true;
                    this.mode = QuestionMode.edit;
                }

                if (isFormCompleted) {
                    this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
                }                
                
                this.initForm();  

                this.initExpenseOptions();                
       });          
    }

    initExpenseOptions() {
        
        this.personalExpensesOptions = ['Clothing', 'Hair Care and Beauty', 'Alcohol', 'Entertainments', 'Gifts'];

        if (this.region == 'AB')
            this.personalExpensesOptions = ['Personal hygiene', 'Clothing', 'Prescriptions and medicines', 'Educational expenses', 'Life insurance', 'Medical and Dental insurance', 'Birthday and Christmas gifts', 'Entertainment and recreation', 'Vacation'];
        
            if (this.region == 'NL')
            this.personalExpensesOptions = ['Hair care and toiletries', 'Clothing and footwear', 'Entertainment/Hobbies', 'Alcohol/Tobacco', 'Vacation(s)', 'Education/School expenses', 'Medical/Medication expenses', 'Dental/Eye care expenses', 'Cell phone'];  
            
    }

    initForm(data?: PersonalExpensesDto) {
        this.personalExpensesForm = new FormGroup({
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
        console.log('Personal Expenses Costs', 'Save and Exit');
    }

    private async doNext() {
        console.log('Personal Expenses Costs', 'Next');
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

        if (this.personalExpensesList.length == 0) {
            this.personalExpensesList.push(new PersonalExpensesDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        
        if (this.isUpdate) {
            return await this.financialExpensesService.updatePersonalExpenses(this.personalExpensesList).toPromise();   
        } else {
            return await this.financialExpensesService.createPersonalExpenses(this.personalExpensesList).toPromise();   
        }     
    }

    addExpense() {
        if (this.personalExpensesForm.valid) {           
            let newElement = new PersonalExpensesDto({
                    expense: (this.personalExpensesForm.value.expense as string),
                    value: (this.personalExpensesForm.value.value as number),
                    userId: this.appSession.userId,
                    id: -1
                });     
                
                if (this.elementSelected == undefined) {
                    this.personalExpensesList.push(newElement);                   
                } else {
                    this.personalExpensesList[this.elementSelected].expense = newElement.expense;
                    this.personalExpensesList[this.elementSelected].value = newElement.value;
                } 
            }
            this.initForm();
            this.elementSelected = undefined;
    }

    async refreshList() {
        this.personalExpensesList = await this.financialExpensesService
        .getPersonalExpensesByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: PersonalExpensesDto) {
        this.personalExpensesList.splice(this.personalExpensesList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemPersonalExpensesAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.personalExpensesList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

    


