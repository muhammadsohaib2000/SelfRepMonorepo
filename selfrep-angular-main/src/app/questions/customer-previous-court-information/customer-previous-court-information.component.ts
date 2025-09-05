import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "dayjs";
import {
    ConfigurationServiceProxy,
    PreviousCourtInformationDto,
    PreviousCourtInformationServiceProxy,
    SubscriptionServiceProxy
} from '@shared/service-proxies/service-proxies';
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {FooterActionType} from '../question-footer/question-footer.component';
import { AppConsts } from '@shared/AppConsts';
import * as dayjs from 'dayjs';

@Component({
    selector: 'app-customer-previous-court-information',
    templateUrl: './customer-previous-court-information.component.html',
    styleUrls: ['./customer-previous-court-information.component.less']
})
export class CustomerPreviousCourtInformationComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();
    @Output() busy = new EventEmitter<boolean>();

    isFirstTime = true;
    previousCourtInformationForm: FormGroup;
    previousSeparationInformationForm: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;

    constructor(
        injector: Injector,
        private readonly previousCourtService: PreviousCourtInformationServiceProxy,
        private _subscriptionService: SubscriptionServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy
    ) {
        super(injector);
    }

    async ngOnInit() {
        // check onetime subscription
        this.haveActiveOneTimeSubscription = await this.subscriptionServiceProxy
                .haveActiveOneTimeSubscription()
                .toPromise();
        const isFormCompleted = await this.configurationService.getIsFormsCompleted().toPromise();

        // check if previous data exists
        let existingData = await this.previousCourtService
            .getByUserId(this.appSession.userId)
            .toPromise();

        this.isUpdate = existingData.userId ? true : false;
        this.elementId = existingData.userId ? existingData.id : -1;
        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        this.initForm(existingData.userId ? existingData : undefined);
    }

    get todayDate() {
        return new Date();
    }

    initForm(data?: PreviousCourtInformationDto) {
        this.previousCourtInformationForm = new FormGroup({
            previousCourtOrder: new FormControl<boolean>({
                value: data ? data.previousCourtOrder : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            courtCity: new FormControl<string>({
                value: data ? data.courtCity : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            },),
            courtJudge: new FormControl<string>({
                value: data ? data.courtJudge : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            },),
            courtDate: new FormControl<Dayjs>({
                value: data && data.courtDate.isAfter('1900-01-01') ? data.courtDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            },),
        });

        this.previousSeparationInformationForm = new FormGroup({
            previousSeparationAgreement: new FormControl<boolean>({
                value: data ? data.previousSeparationAgreement : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            separationDate: new FormControl<Dayjs>({
                value: data && data.courtDate.isAfter('1900-01-01') ? data.separationDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            },),
        })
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
            case FooterActionType.Previous: {
                await this.doPrevious();
                break;
            }
        }
    }

    private redirectSubscription(): void {
        this._subscriptionService
            .getLastUserSubscription()
            .subscribe( (response) => {
                if (response.type == "Unsubscribed") {
                    window.location.href = AppConsts.appBaseUrl + "/app/payment-subscription";
                } else {
                    this.ngOnInit();
                }
            });
    }

    private async doSaveAndExit() {
        console.log('Previous Court information', 'Save and Exit');

        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                this.redirectSubscription();
            } else return;
        } else {
            this.redirectSubscription();
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async doNext() {
        console.log('Previous Court information', 'Next');
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async doPrevious() {
        // Tell parent to go previous!
        this.action.emit(StepAction.Previous);
    }

    private async save() {
        this.busy.emit(true);

        if (this.previousCourtInformationForm.valid) {
            const model = new PreviousCourtInformationDto({

                previousCourtOrder: (this.previousCourtInformationForm.value.previousCourtOrder as boolean),
                courtCity: (this.previousCourtInformationForm.value.courtCity as string),
                courtJudge: (this.previousCourtInformationForm.value.courtJudge as string),
                courtDate: (this.previousCourtInformationForm.value.courtDate as Dayjs),
                previousSeparationAgreement: (this.previousSeparationInformationForm.value.previousSeparationAgreement as boolean),
                separationDate: (this.previousSeparationInformationForm.value.separationDate as Dayjs),
                userId: this.appSession.userId,
                id: this.elementId,
            })

            let result = (this.isUpdate ? await this.previousCourtService.update(model).toPromise() : await this.previousCourtService.create(model).toPromise());
            abp.notify.success(this.l('SavedSuccessfully'));
            this.busy.emit(false);

            return !!result?.userId;
        }
    }
}

