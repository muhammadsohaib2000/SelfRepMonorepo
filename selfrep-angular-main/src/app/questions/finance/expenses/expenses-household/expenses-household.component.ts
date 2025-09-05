import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {HouseholdDto, FinancialExpensesServiceProxy, HouseholdAddModel, GeneralInformationServiceProxy, SubscriptionServiceProxy, ConfigurationServiceProxy} from '@shared/service-proxies/service-proxies';
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { Router } from '@angular/router';
import { ActionType, ItemHouseholdAction } from './item-household/item-household.component';
import { finalize } from '@node_modules/rxjs/operators';

@Component({
    selector: 'app-expenses-household',
    templateUrl: './expenses-household.component.html',
    styleUrls: ['./expenses-household.component.less']
})
export class ExpensesHouseholdComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    householdList: HouseholdDto[] = [];

    householdForm: FormGroup;

    householdExpensesOptions: string[] = [];

    region: string = '';

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    elementSelected: number = undefined;

    constructor(
        injector: Injector,
        router: Router,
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
        this.householdList = await this.financialExpensesService
            .getHouseholdExpensesByUserId(this.appSession.userId)
            .toPromise();

       this._generalService.getByUserId(abp.session.userId)       
       .subscribe((response) => {
                this.region = response.provinceOrStateOfResidence;                

                console.log('Expenses List', this.householdList);
                this.householdList = this.householdList.filter(e => e.expense !== '_');
                
                this.isUpdate = this.householdList.length > 0 ? true : false;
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

        this.householdExpensesOptions = ['Groceries', 'Household supplies', 'Meals outside the home', 'Pet care', 'Laundry and Dry Cleaning'];

        if (this.region == 'AB')
            this.householdExpensesOptions = ['Food and Household supplies', 'Laundry and Dry Cleaning', 'Telephone, Cable TV and Internet fees'];

        if (this.region == 'NB')
            this.householdExpensesOptions = ['Food', 'Clothing', 'Laundry and Dry Cleaning', 'Telephone', 'Cable TV'];        
            
        if (this.region == 'NL')
            this.householdExpensesOptions = ['Groceries/Household supplies', 'Meals outside the home', 'Dry cleaning/laundry', 'Pet care'];
    }

    initForm(data?: HouseholdDto) {
        this.householdForm = new FormGroup({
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
        console.log('Household Costs', 'Save and Exit');
    }

    private async doNext() {
        console.log('Household Costs', 'Next');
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
        if (this.householdList.length == 0) {
            this.householdList.push(new HouseholdDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));

        if (this.isUpdate) { 
            return await this.financialExpensesService.updateHouseholdExpenses(this.householdList).toPromise();       
        } else {
            return await this.financialExpensesService.createHouseholdExpenses(this.householdList).toPromise();        
        }
    }

    addExpense() {
        if (this.householdForm.valid) {           
            let newElement = new HouseholdDto({
                    expense: (this.householdForm.value.expense as string),
                    value: (this.householdForm.value.value as number),
                    userId: this.appSession.userId,
                    id: -1
                }); 
                
                if (this.elementSelected == undefined) {
                    this.householdList.push(newElement);                   
                } else {
                    this.householdList[this.elementSelected].expense = newElement.expense;
                    this.householdList[this.elementSelected].value = newElement.value;
                } 
            }
            this.initForm();
            this.elementSelected = undefined;
    }

    async refreshList() {
        this.householdList = await this.financialExpensesService
        .getHouseholdExpensesByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: HouseholdDto) {
        this.householdList.splice(this.householdList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemHouseholdAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.householdList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

