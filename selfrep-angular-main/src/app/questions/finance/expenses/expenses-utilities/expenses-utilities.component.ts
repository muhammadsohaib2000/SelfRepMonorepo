import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {UtilitiesDto, FinancialExpensesServiceProxy, UtilitiesAddModel, SubscriptionServiceProxy, ConfigurationServiceProxy, GeneralInformationServiceProxy} from "../../../../../shared/service-proxies/service-proxies";
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { ActionType, ItemUtilitiesAction } from './item-utilities/item-utilities.component';

@Component({
    selector: 'app-expenses-utilities',
    templateUrl: './expenses-utilities.component.html',
    styleUrls: ['./expenses-utilities.component.less']
})
export class ExpensesUtilitiesComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    utilitiesList: UtilitiesDto[] = [];

    utilitiesForm: FormGroup;

    utilitiesCostExpensesOptions: string[] = [];

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    elementSelected: number = undefined;

    region: string = '';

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
        this.utilitiesList = await this.financialExpensesService
            .getUtilitiesExpensesByUserId(this.appSession.userId)
            .toPromise();
        
        this._generalService.getByUserId(abp.session.userId).subscribe((response) => {
            this.region = response.provinceOrStateOfResidence;

            this.utilitiesList = this.utilitiesList.filter(e => e.expense !== '_');
            this.isUpdate = this.utilitiesList.length > 0 ? true : false;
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
        this.utilitiesCostExpensesOptions = ['Water', 'Heat', 'Electricity', 'Telephone', 'Cell phone', 'Cable', 'Internet']; 

        if (this.region == 'NL')
            this.utilitiesCostExpensesOptions = ['Heat/Fuel', 'Electricity', 'Water/Sewer', 'Telephone', 'Cable/Internet', 'Lawn care/Snow removal'];   
    }

    initForm(data?: UtilitiesDto) {
        this.utilitiesForm = new FormGroup({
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
        console.log('Utilities Costs', 'Save and Exit');
    }

    private async doNext() {
        console.log('Utilities Costs', 'Next');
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
        if (this.utilitiesList.length == 0) {
            this.utilitiesList.push(new UtilitiesDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
          
        if (this.isUpdate) {
            return await this.financialExpensesService.updateUtilitiesExpenses(this.utilitiesList).toPromise();   
        } else {
            return await this.financialExpensesService.createUtilitiesExpenses(this.utilitiesList).toPromise();   
        }    
    }

    addExpense() {
        if (this.utilitiesForm.valid) {           
            let newElement = new UtilitiesDto({
                    expense: (this.utilitiesForm.value.expense as string),
                    value: (this.utilitiesForm.value.value as number),
                    userId: this.appSession.userId,
                    id: -1
                });      
                
                if (this.elementSelected == undefined) {
                    this.utilitiesList.push(newElement);                   
                } else {
                    this.utilitiesList[this.elementSelected].expense = newElement.expense;
                    this.utilitiesList[this.elementSelected].value = newElement.value;
                } 
            }
            this.initForm();
            this.elementSelected = undefined;
    }

    async refreshList() {
        this.utilitiesList = await this.financialExpensesService
        .getUtilitiesExpensesByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: UtilitiesDto) {
        this.utilitiesList.splice(this.utilitiesList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemUtilitiesAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.utilitiesList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

