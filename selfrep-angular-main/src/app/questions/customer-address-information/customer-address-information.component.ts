import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../shared/app-component-base";
import {QuestionMode, StepAction} from "../../forms/forms.component";
import {AddressInformationDto, AddressInformationServiceProxy, ConfigurationServiceProxy, SubscriptionServiceProxy} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../question-footer/question-footer.component';
import {AppConsts} from "../../../shared/AppConsts";

@Component({
    selector: 'app-customer-address-information',
    templateUrl: './customer-address-information.component.html',
    styleUrls: ['./customer-address-information.component.less']
})
export class CustomerAddressInformationComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();
    @Output() busy = new EventEmitter<boolean>();

    isFirstTime = true;
    requirePreviousAddressInformation = false;
    addressInformationForm: FormGroup;

    haveActiveOneTimeSubscription = false;

    isUpdate = false;
    elementId = -1;


    constructor(
        injector: Injector,
        private readonly addressInformationService: AddressInformationServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy,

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
        let existingData = await this.addressInformationService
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

        this.busy.emit(false);
    }

    initForm(data?: AddressInformationDto) {
        if (data) {
            this.requirePreviousAddressInformation = data.timeLivingInCurrentAddress < 12;
        }
        this.addressInformationForm = new FormGroup({
            currentAddress: new FormControl<string>({
                value: data ? data.currentAddress : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            timeLivingInAddress: new FormControl<number>({
                value: data ? data.timeLivingInCurrentAddress : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.min(1)]),
            phoneNumber: new FormControl<string>({
                value: data ? data.phoneNumber : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, /*[Validators.pattern(AppConsts.usCanadaPhoneNumberRegex)]*/),
            previousAddress: new FormControl<string>({
                value: data ? data.previousAddress : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            cellPhoneNumber: new FormControl<string>({
                value: data ? data.cellPhoneNumber : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, /*[Validators.pattern(AppConsts.usCanadaPhoneNumberRegex)]*/),
            emailAddress: new FormControl<string>({
                value: data ? data.emailAddress : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.pattern(AppConsts.emailRegex)]),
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
            case FooterActionType.Previous: {
                await this.doPrevious();
                break;
            }
        }
    }

    private async doSaveAndExit() {
    }

    private async doNext() {
        console.log('Address information', 'Next');
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
        this.busy.emit(true);
    }

    private async doPrevious() {
        // Tell parent to go previous!
        this.action.emit(StepAction.Previous);
    }

    private async save() {
        if (this.addressInformationForm.value.cellPhoneNumber == "" && this.addressInformationForm.value.phoneNumber == "") {
            this.notify.info("At least one phone number is required");
            return false;
        }
        if (this.addressInformationForm.valid) {
            const model = new AddressInformationDto({
                currentAddress: (this.addressInformationForm.value.currentAddress as string),
                timeLivingInCurrentAddress: (this.addressInformationForm.value.timeLivingInAddress as number),
                phoneNumber: (this.addressInformationForm.value.phoneNumber as string),
                cellPhoneNumber: (this.addressInformationForm.value.cellPhoneNumber as string),
                emailAddress: (this.addressInformationForm.value.emailAddress as string),
                previousAddress: (this.addressInformationForm.value.previousAddress as string),
                currentZipCode: "00",
                previousZipCode: "00",
                userId: this.appSession.userId,
                id: this.elementId,
            })

            let result = (this.isUpdate ? await this.addressInformationService.update(model).toPromise() : await this.addressInformationService.create(model).toPromise());
            abp.notify.success(this.l('SavedSuccessfully'));
            return !!result?.userId;
        }
        return false;
    }

    setTime(value: any) {
        this.requirePreviousAddressInformation = value < 12;
    }

}
