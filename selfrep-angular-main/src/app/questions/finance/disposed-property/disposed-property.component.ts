import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import { Router } from '@angular/router';
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    DisposedPropertyDetailsDto,
    DisposedPropertyServiceProxy, DisposedPropertyAddModel,
    SubscriptionServiceProxy,
    DisposedPropertyDto,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../question-footer/question-footer.component';
import {ActionType, ItemDisposedPropertyDetailAction} from './item-disposed-property-detail/item-disposed-property-detail.component';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-disposed-property',
    templateUrl: './disposed-property.component.html',
    styleUrls: ['./disposed-property.component.less']
})
export class DisposedPropertyComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;
    itemsList: DisposedPropertyDetailsDto[] = [];

    itemSelected: number = undefined;

    form: FormGroup;

    subscriptions: Subscription[] = [];
    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

    constructor(
        injector: Injector,
        private router: Router,
        private readonly _disposedPropertiesService: DisposedPropertyServiceProxy,
        private _subscriptionService : SubscriptionServiceProxy,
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
        var result = await this._disposedPropertiesService
        .get()
        .toPromise();

        if (result.disposedProperties != undefined)
            this.itemsList = result.disposedProperties;

        this.isUpdate = this.itemsList.length > 0 ? true : false;
        this.elementId = result.userId ? result.id : -1;
        this.elementUserId = result.userId ? result.userId : -1;

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }

        this.initForm();
    }

    initForm(data?: DisposedPropertyDetailsDto) {
        this.form = new FormGroup({
            category: new FormControl<string>({
                value: data ? data.category : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            details: new FormControl<string>({
                value: data ? data.details : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            value: new FormControl<number>({
                value: data ? data.value : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(0)]),
        });
    }

    async captureAction(action: FooterActionType) {
        switch (action) {
            case FooterActionType.SaveAndExit: {
                await this.doNext();
                break;
            }
            case FooterActionType.Next: {
                await this.doNext();
                break;
            }
            case FooterActionType.Previous: {
                await this.doPrevious();
                break;
            }
        }
    }

    private async doNext() {
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                await this.ngOnInit()
            } else return;
        }

        let subscription4 = this._subscriptionService
            .getLastUserSubscription()
            .subscribe(response => {

            if (response.type == 'Unsubscribed')
            {
                this.router.navigate(['/app/payment-subscription']);
            }
      })

    this.subscriptions.push(subscription4);

        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async doPrevious() {
        this.action.emit(StepAction.Previous);
    }

    private async save() {
        if (this.itemsList.length == 0) {
            this.itemsList.push(new DisposedPropertyDetailsDto({
                details: "_",
                category: undefined,
                value: undefined,
                id: -1
            }));
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        
        if (this.isUpdate) {
            return await this._disposedPropertiesService.update(new DisposedPropertyDto({
                id: this.elementId,
                userId: this.elementUserId,
                disposedProperties: this.itemsList
            })).toPromise();
        } else {
            return await this._disposedPropertiesService.create(new DisposedPropertyAddModel({
                properties: this.itemsList,
            })).toPromise();
        }
    }

    addItem() {
        if (this.form.valid) {
            const newItem = new DisposedPropertyDetailsDto({
                details: (this.form.value.details as string),
                category: (this.form.value.category as string),
                value: (this.form.value.value as number),
                id: -1
            });
            if (this.itemSelected == undefined) {
                this.itemsList.push(newItem);
            } else {
                this.itemsList[this.itemSelected] = newItem;
            }
            this.initForm();
            this.itemSelected = undefined;
        }
    }

    async refreshList() {
        var result = await this._disposedPropertiesService
            .get()
            .toPromise();

        this.itemsList = result.disposedProperties;
    }

    captureItemAction(itemAction: ItemDisposedPropertyDetailAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.itemSelected = this.itemsList.indexOf(itemAction.data);
                this.initForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                this.itemsList.splice(this.itemsList.indexOf(itemAction.data), 1);
                break;
        }
    }
}
