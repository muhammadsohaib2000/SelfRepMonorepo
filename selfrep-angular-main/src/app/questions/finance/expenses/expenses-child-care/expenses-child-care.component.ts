import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {ChildCareAddModel, ChildCareDto, ConfigurationServiceProxy, FinancialExpensesServiceProxy, GeneralInformationServiceProxy, SubscriptionServiceProxy} from "../../../../../shared/service-proxies/service-proxies";
import {QuestionMode, StepAction} from "../../../../forms/forms.component";
import { Router } from '@angular/router';
import { ActionType, ItemChildCareAction } from './item-child-care/item-child-care.component';

@Component({
    selector: 'app-expenses-child-care',
    templateUrl: './expenses-child-care.component.html',
    styleUrls: ['./expenses-child-care.component.less']
})
export class ExpensesChildCareComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    childCareList: ChildCareDto[] = [];

    childCareForm: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;

    elementSelected: number = undefined;

    region: string = '';

    childCareExpensesOptions: string[] = [];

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
        this.childCareList = await this.financialExpensesService
            .getChildCareByUserId(this.appSession.userId)
            .toPromise();

        this._generalService.getByUserId(abp.session.userId).subscribe((response) => {
            this.region = response.provinceOrStateOfResidence;

            this.childCareList = this.childCareList.filter(e => e.expense !== '_');

            this.isUpdate = this.childCareList.length > 0 ? true : false;

            if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
                this.isFirstTime = true;
                this.mode = QuestionMode.edit;
            }

            if (isFormCompleted) {
                this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
            }
            this.initForm();
        });
    }

    initExpenseOptions() {
        this.childCareExpensesOptions = ['Daycare expense', 'Babysitting costs']; 

        if (this.region == 'NL')
            this.childCareExpensesOptions = ['School fees/supplies/tuition', 'School lunches', 'Activities and related expenses', 'Daycare/Babysitter/Summer camps', 'Clothing and footwear', 'Hair care and toiletries', 'Entertainment/Hobbies', 'Transportation', 'Books/Toys/Gifts(birthday, holiday, etc.)', 'Medical/Medication expenses', 'Dental expenses', 'Eye care expenses'];   
    }

    initForm(data?: ChildCareDto) {
        this.childCareForm = new FormGroup({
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
        console.log('Child Care', 'Save and Exit');
    }

    private async doNext() {
        console.log('Child Care', 'Next');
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
        if (this.childCareList.length == 0) {
            this.childCareList.push(new ChildCareDto({
                expense: '_',
                value: 0,
                userId: this.appSession.userId,
                id: -1
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));

        if (this.isUpdate) {
            return await this.financialExpensesService.updateChildCare(this.childCareList).toPromise();  
        } else {
            return await this.financialExpensesService.createChildCare(this.childCareList).toPromise();  
        }
    }

    addExpense() {
        if (this.childCareForm.valid) {           
            let newElement = new ChildCareDto({
                    expense: (this.childCareForm.value.expense as string),
                    value: (this.childCareForm.value.value as number),
                    userId: this.appSession.userId,
                    id: -1
                });
                
                if (this.elementSelected == undefined) {
                    this.childCareList.push(newElement);                   
                } else {
                    this.childCareList[this.elementSelected].expense = newElement.expense;
                    this.childCareList[this.elementSelected].value = newElement.value;
                }
            }
            this.initForm();
            this.elementSelected = undefined;
    }

    async refreshList() {
        this.childCareList = await this.financialExpensesService
        .getChildCareByUserId(this.appSession.userId)
        .toPromise();
    }
    
    deleteExpense(ex: ChildCareDto) {
        this.childCareList.splice(this.childCareList.indexOf(ex), 1);
    }
    
    captureItemAction(itemAction: ItemChildCareAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.elementSelected = this.childCareList.indexOf(itemAction.data);
                this.initForm(itemAction.data);                    
                break;
            case ActionType.delete:
                this.deleteExpense(itemAction.data);
                break;
        }
    }
}

