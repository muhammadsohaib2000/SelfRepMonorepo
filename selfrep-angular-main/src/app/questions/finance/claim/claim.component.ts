import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    ClaimsServiceProxy,
    ClaimsDto,
    ClaimsAddModelDto,
    SubscriptionServiceProxy,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../question-footer/question-footer.component';
import { Subscription } from 'rxjs';
import { Dayjs } from 'dayjs';
import { MatRadioChange } from '@angular/material/radio';

@Component({
    selector: 'app-claim',
    templateUrl: './claim.component.html',
    styleUrls: ['./claim.component.less']
})
export class ClaimComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;

    form: FormGroup;

    subscriptions: Subscription[] = [];

    propertyValue: string | undefined = undefined;
    divisionValue: string | undefined = undefined;
    enrichmentValue: string | undefined = undefined;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

    constructor(
        injector: Injector,
        private readonly _claimsService: ClaimsServiceProxy,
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
        
        const result = await this._claimsService.getClaimsDivorce().toPromise();
    
        this.isUpdate = result.id > 0 ? true : false;
        this.elementId = result.userId ? result.id : -1;
        this.elementUserId = result.userId ? result.userId : -1;

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }

        if(!this.isUpdate){
            this.initForm();
        } else {
            this.initForm(result);
            this.propertyValue = result.adquiredPropertiesSeparated
                                    ? 'adquiredPropertiesSeparated' 
                                    : 'adquiredPropertiesTogether';
            
            this.divisionValue = result.equalDivision
                                    ? 'equalDivision' 
                                    : 'unequalDivision';
                
            this.enrichmentValue = result.notUnjustEnrichment
                                    ? 'notUnjustEnrichment' 
                                    : 'unjustEnrichment';
        }
    }

    initForm(data?: ClaimsDto) {
        this.form = new FormGroup({
            nowSeparated: new FormControl<boolean>({
                value: data ? data.nowSeparated : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            adultery: new FormControl<boolean>({
                value: data ? data.adultery : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            cruelty: new FormControl<boolean>({
                value: data ? data.cruelty : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            parentingArrangement:  new FormControl<string>({
                value: data ? data.parentingArrangement : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            plaintiffNoticeWay:  new FormControl<string>({
                value: data ? data.plaintiffNoticeWay : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            defendantNoticeWay:  new FormControl<string>({
                value: data ? data.defendantNoticeWay : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            financialArrangement:  new FormControl<string>({
                value: data ? data.financialArrangement : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            agreements:  new FormControl<string>({
                value: data ? data.agreements : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            courtProceeding:  new FormControl<string>({
                value: data ? data.courtProceeding : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            courtProceedingDetails:  new FormControl<string>({
                value: data ? data.courtProceedingDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            claimingSupport: new FormControl<boolean>({
                value: data ? data.claimingSupport : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            claimingDetails:  new FormControl<string>({
                value: data ? data.claimingDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            notClaimingSupport: new FormControl<boolean>({
                value: data ? data.notClaimingSupport : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            proposesSupport: new FormControl<boolean>({
                value: data ? data.proposesSupport : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            proposesDetails:  new FormControl<string>({
                value: data ? data.proposesDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            partiesResidentSamePlace: new FormControl<boolean>({
                value: data ? data.partiesResidentSamePlace : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            jointResidentSamePlace: new FormControl<boolean>({
                value: data ? data.jointResidentSamePlace : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            habitualResidentSamePlace: new FormControl<boolean>({
                value: data ? data.habitualResidentSamePlace : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            claimDivorceIssuedSamePlace: new FormControl<boolean>({
                value: data ? data.claimDivorceIssuedSamePlace : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            spouseDeceased: new FormControl<boolean>({
                value: data ? data.spouseDeceased : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            adquiredPropertiesSeparated: new FormControl<boolean>({
                value: data ? data.adquiredPropertiesSeparated : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            adquiredPropertiesTogether: new FormControl<boolean>({
                value: data ? data.adquiredPropertiesTogether : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            separationAgreementDate: new FormControl<Dayjs>({
                value: data ? data.separationAgreementDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            exemptions:  new FormControl<string>({
                value: data ? data.exemptions : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            equalDivision: new FormControl<boolean>({
                value: data ? data.equalDivision : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            unequalDivision: new FormControl<boolean>({
                value: data ? data.unequalDivision : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            divisionDetails:  new FormControl<string>({
                value: data ? data.divisionDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            notUnjustEnrichment: new FormControl<boolean>({
                value: data ? data.notUnjustEnrichment : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            unjustEnrichment: new FormControl<boolean>({
                value: data ? data.unjustEnrichment : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            unjustEnrichmentDetails: new FormControl<string>({
                value: data ? data.unjustEnrichmentDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
        });
    }

    async captureAction(action: FooterActionType) {
        switch (action) {
            case FooterActionType.SaveAndExit: {
                await this.save();
                break;
            }
            case FooterActionType.Previous: {
                await this.doPrevious();
                break;
            }
        }
    }

    private async save() {
        console.log('isValid => ', this.form.valid);
        console.log('values => ', this.form.value);

        if (this.isFirstTime) {
            try {
                if (this.isUpdate) {
                    const claimsModel = new ClaimsDto(this.form.value);
                    claimsModel.id = this.elementId;
                    claimsModel.userId = this.elementUserId;
                    await this._claimsService.updateClaimsDivorce(claimsModel).toPromise();
                } else {
                    const claimsModel = new ClaimsAddModelDto(this.form.value);
                    await this._claimsService.createClaimsDivorce(claimsModel).toPromise();
                }
                
                abp.notify.success(this.l('SavedSuccessfully'));
                this.ngOnInit();
            } catch (error) {
                abp.notify.error( 'There was an error creating the resource');
            }
        }
    }

    private async doPrevious() {
        this.action.emit(StepAction.Previous);
    }
    
    onPropertyChange(event: MatRadioChange){
        this.form.patchValue({
            adquiredPropertiesSeparated: false,
            adquiredPropertiesTogether: false,
            [event.value]: true
        });
    }

    onDivisionChange(event: MatRadioChange){
        this.form.patchValue({
            equalDivision: false,
            unequalDivision: false,
            [event.value]: true
        });
    }

    onEnrichmentChange(event: MatRadioChange){
        this.form.patchValue({
            notUnjustEnrichment: false,
            unjustEnrichment: false,
            [event.value]: true
        });
    }
}
