import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {HealthDto, FinancialExpensesServiceProxy, HealthAddModel, SubscriptionServiceProxy, ConfigurationServiceProxy, GeneralInformationServiceProxy} from "../../../../../shared/service-proxies/service-proxies";
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { Router } from '@angular/router';
import { ActionType, ItemHealthAction } from './item-health/item-health.component';

@Component({
    selector: 'app-expenses-health',
    templateUrl: './expenses-health.component.html',
    styleUrls: ['./expenses-health.component.less']
})
export class ExpensesHealthComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    healthList: HealthDto[] = [];

    healthForm: FormGroup;

    healthExpensesOptions: string[] = [];

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    region: string = '';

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
        this.healthList = await this.financialExpensesService
            .getHealthExpensesByUserId(this.appSession.userId)
            .toPromise();

        this._generalService.getByUserId(abp.session.userId)
            .subscribe((response) => {
                this.region = response.provinceOrStateOfResidence;

                this.healthList = this.healthList.filter(e => e.expense !== '_');

                this.isUpdate = this.healthList.length > 0 ? true : false;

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
        this.healthExpensesOptions = ['Insurance', 'Dental', 'Medicine', 'Eye'];

        if (this.region == 'NL')
            this.healthExpensesOptions = ['Medical insurance premiums', 'Dental insurance premiums', 'Life insurance premiums', 'Disability insurance premiums']; 
    }

    initForm(data?: HealthDto) {
        this.healthForm = new FormGroup({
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
        console.log('Health Costs', 'Save and Exit');
    }

    private async doNext() {
        console.log('Health Costs', 'Next');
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
        console.log("Trace", this.healthList, this.isUpdate)
        if (this.healthList.length == 0) {
            this.healthList.push(new HealthDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));

        if (this.isUpdate) {
            return await this.financialExpensesService.updateHealthExpenses(this.healthList).toPromise();  
        } else {
            return await this.financialExpensesService.createHealthExpenses(this.healthList).toPromise(); 
        }
    }

    addExpense() {
        if (this.healthForm.valid) {           
            let newElement = new HealthDto({
                    expense: (this.healthForm.value.expense as string),
                    value: (this.healthForm.value.value as number),
                    userId: this.appSession.userId,
                    id: -1
                }); 
                
                if (this.elementSelected == undefined) {
                    this.healthList.push(newElement);                   
                } else {                    
                    this.healthList[this.elementSelected].expense = newElement.expense;
                    this.healthList[this.elementSelected].value = newElement.value;
                } 
            }
            this.initForm();
            this.elementSelected = undefined;
    }

    async refreshList() {
        this.healthList = await this.financialExpensesService
        .getHealthExpensesByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: HealthDto) {
        this.healthList.splice(this.healthList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemHealthAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.healthList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

