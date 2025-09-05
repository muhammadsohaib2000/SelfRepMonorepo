import {Component, Directive, EventEmitter, HostListener, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {HousingDto, FinancialExpensesServiceProxy, HousingAddModel, GeneralInformationServiceProxy, SubscriptionServiceProxy, ConfigurationServiceProxy} from '@shared/service-proxies/service-proxies';
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { ActionType, ItemHousingAction } from './item-housing/item-housing.component';

@Component({
    selector: 'app-expenses-housing',
    templateUrl: './expenses-housing.component.html',
    styleUrls: ['./expenses-housing.component.less']
})

export class ExpensesHousingComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();
        
    isFirstTime = true;
    housingList: HousingDto[] = [];

    housingForm: FormGroup;

    housingExpensesOptions: string[] = [];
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
         this.housingList = await this.financialExpensesService
         .getHousingExpensesByUserId(this.appSession.userId)
         .toPromise();

         this._generalService.getByUserId(abp.session.userId).subscribe((response) => {
            this.region = response.provinceOrStateOfResidence;
            
            this.housingList = this.housingList.filter(e => e.expense !== '_');

            this.isUpdate = this.housingList.length > 0 ? true : false;
     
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
        this.housingExpensesOptions = ['Rent or mortgage', 'Property taxes', 'Property insurance', 'Condominium fees', 'Repairs and maintenance'];

        if (this.region == 'AB')
            this.housingExpensesOptions = ['Rent or Mortgage payments', 'Property tax', 'Property insurance', 'Condominium fees', 'Utilities (electricity, heating, water and sewer)', 'Repairs and maintenance'];
        
        if (this.region == 'NB')
            this.housingExpensesOptions = ['Rent', 'Mortgage', 'Property tax', 'Property insurance', 'Electricity', 'Heating (other than electric)', 'Water', 'Repairs and maintenance'];
       
        if (this.region == 'NL')
            this.housingExpensesOptions = ['Rent/Mortgage', 'Property Taxes', 'Property/Rent insurance', 'Condominium fees', 'Repairs/Maintenance'];   
    }

    initForm(data?: HousingDto) {
        this.housingForm = new FormGroup({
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
        console.log('Housing Costs', 'Save and Exit');
    }

    private async doNext() {
        console.log('Housing Costs', 'Next');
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
        if (this.housingList.length == 0) {
            this.housingList.push(new HousingDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        if (this.isUpdate) {
            return await this.financialExpensesService.updateHousingExpenses(this.housingList).toPromise(); 
        }
        else {
            return await this.financialExpensesService.createHousingExpenses(this.housingList).toPromise(); 
        }
    }

    addExpense() {
        if (this.housingForm.valid) {           
            let newElement = new HousingDto({
                    expense: (this.housingForm.value.expense as string),
                    value: (this.housingForm.value.value as number),
                    userId: this.appSession.userId,
                    id: -1
                });  
                
                if (this.elementSelected == undefined) {
                    this.housingList.push(newElement);                   
                } else {
                    this.housingList[this.elementSelected].expense = newElement.expense;
                    this.housingList[this.elementSelected].value = newElement.value;
                } 
            }
            this.initForm();
            this.elementSelected = undefined;
    }

    async refreshList() {
        this.housingList = await this.financialExpensesService
        .getHousingExpensesByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: HousingDto) {
        this.housingList.splice(this.housingList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemHousingAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.housingList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

