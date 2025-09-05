import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {TransportationDto, FinancialExpensesServiceProxy, TransportationAddModel, GeneralInformationServiceProxy, SubscriptionServiceProxy, ConfigurationServiceProxy} from '@shared/service-proxies/service-proxies';
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { ActionType, ItemTransportationAction } from './item-transportation/item-transportation.component';

@Component({
    selector: 'app-expenses-transportation',
    templateUrl: './expenses-transportation.component.html',
    styleUrls: ['./expenses-transportation.component.less']
})
export class ExpensesTransportationComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    transportationList: TransportationDto[] = [];

    transportationForm: FormGroup;

    transportationExpensesOptions: string[] = [];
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
        this.transportationList = await this.financialExpensesService
            .getTransportationExpensesByUserId(this.appSession.userId)
            .toPromise();

        this._generalService.getByUserId(abp.session.userId).subscribe((response) => {
            this.region = response.provinceOrStateOfResidence;

            console.log('Expenses List', this.transportationList);
            this.transportationList = this.transportationList.filter(e => e.expense !== '_');
            this.isUpdate = this.transportationList.length > 0 ? true : false;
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

        this.transportationExpensesOptions = ['Public transit', 'Taxis', 'Gas and oil', 'Car insurance and license', 'Repairs and maintenance', 'Parking', 'Car Loan or Lease Payments'];

        if (this.region == 'AB' || this.region == 'NB')
            this.transportationExpensesOptions = ['Auto insurance', 'License and registration', 'Gas and oil', 'Parking', 'Auto servicing', 'Public transit and taxis'];
        
        if (this.region == 'NL')
            this.transportationExpensesOptions = ['Public transit/Taxis', 'Gas/Oil', 'Car loan/lease payments', 'Car Insurance', 'License(s)', 'Parking', 'Repairs/Maintenance'];
    }

    initForm(data?: TransportationDto) {
        this.transportationForm = new FormGroup({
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
        console.log('Transportation Costs', 'Save and Exit');
    }

    private async doNext() {
        console.log('Transportation Costs', 'Next');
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
        if (this.transportationList.length == 0) {
            this.transportationList.push(new TransportationDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        
        if (this.isUpdate) {
            return await this.financialExpensesService.updateTransportationExpenses(this.transportationList).toPromise(); 
        } else {
            return await this.financialExpensesService.createTransportationExpenses(this.transportationList).toPromise();  
        }
    }

    addExpense() {
        if (this.transportationForm.valid) {           
            let newElement = new TransportationDto({
                    expense: (this.transportationForm.value.expense as string),
                    value: (this.transportationForm.value.value as number),
                    userId: this.appSession.userId,
                    id: -1
                }); 
                
                if (this.elementSelected == undefined) {
                    this.transportationList.push(newElement);                   
                } else {
                    this.transportationList[this.elementSelected].expense = newElement.expense;
                    this.transportationList[this.elementSelected].value = newElement.value;
                } 
            }
            this.initForm();
            this.elementSelected = undefined;
    }

    async refreshList() {
        this.transportationList = await this.financialExpensesService
        .getTransportationExpensesByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: TransportationDto) {
        this.transportationList.splice(this.transportationList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemTransportationAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.transportationList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

