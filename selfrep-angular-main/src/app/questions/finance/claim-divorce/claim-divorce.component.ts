import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../shared/app-component-base";
import {FormControl, FormGroup} from "@angular/forms";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    OtherClaimsDto,
    OtherClaimsAddModelDto,
    FamilyPropertyDto,
    DefenceServiceProxy,
    DefenceDto,
    SubscriptionServiceProxy,
    ConfigurationServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../question-footer/question-footer.component';
import { Subscription } from 'rxjs';
import { Dayjs } from 'dayjs';
import { OtherClaimsServiceProxy, FamilyPropertyServiceProxy } from '../../../../shared/service-proxies/service-proxies';

@Component({
    selector: 'app-claim-divorce',
    templateUrl: './claim-divorce.component.html',
    styleUrls: ['./claim-divorce.component.less']
})
export class ClaimDivorceComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;

    form: FormGroup;
    formFamily: FormGroup;
    formDefence: FormGroup;

    subscriptions: Subscription[] = [];

    haveActiveOneTimeSubscription = false;
    isUpdateResult = false;
    isUpdateFamilyProperty = false;
    isUpdateDefenceResult = false;
    elementUserId = -1;
    resultElementId = -1;
    familyPropertyElementId = -1;
    defenceResultElementId = -1;

    constructor(
        injector: Injector,
        private readonly _otherClaimsService: OtherClaimsServiceProxy,
        private readonly _familyPropertyService: FamilyPropertyServiceProxy,
        private readonly _defenceService: DefenceServiceProxy,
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
        const result = await this._otherClaimsService.getOtherClaims().toPromise();
        const familyProperty = await this._familyPropertyService.getFamilyProperty().toPromise();
        const defenceResult = await this._defenceService.getDefence().toPromise();

        this.isUpdateResult = result.id > 0 ? true : false;
        this.resultElementId = result.userId ? result.id : -1;
        this.isUpdateFamilyProperty = familyProperty.userId ? true : false;
        this.familyPropertyElementId = familyProperty.userId ? familyProperty.id : -1;
        this.isUpdateDefenceResult = defenceResult.userId ? true: false;
        this.defenceResultElementId = defenceResult.userId ? defenceResult.id: -1;

        if (result.userId) {
            this.elementUserId = result.userId;
        } else if (familyProperty.userId) {
            this.elementUserId = familyProperty.userId;
        } else if (defenceResult.userId) {
            this.elementUserId = defenceResult.userId;
        }

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }

        if(!this.isUpdateResult){
            this.initForm();        
        } else {
            this.initForm(result);
        }

        if(!this.isUpdateFamilyProperty){
            this.initFamilyForm();
        } else {
            this.initFamilyForm(familyProperty);
        }

        if(!this.isUpdateDefenceResult){
            this.initDefenceForm();
        } else {
            this.initDefenceForm(defenceResult);
        }
    }

    initForm(data?: OtherClaimsDto) {
        this.form = new FormGroup({
            divorceJudgment: new FormControl<boolean>({
                value: data ? data.divorceJudgment : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            parentingArrangement: new FormControl<boolean>({
                value: data ? data.parentingArrangement : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            childSupport: new FormControl<boolean>({
                value: data ? data.childSupport : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            retroactiveChildSupport: new FormControl<boolean>({
                value: data ? data.retroactiveChildSupport : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            supportDefendant: new FormControl<boolean>({
                value: data ? data.supportDefendant : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            supportPlaintiff: new FormControl<boolean>({
                value: data ? data.supportPlaintiff : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            retroactiveSpouseSupport: new FormControl<boolean>({
                value: data ? data.retroactiveSpouseSupport : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            restrainingOrder: new FormControl<boolean>({
                value: data ? data.restrainingOrder : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            otherRelief: new FormControl<boolean>({
                value: data ? data.otherRelief : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            otherReliefDetails: new FormControl<string>({
                value: data ? data.otherReliefDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            cost: new FormControl<boolean>({
                value: data ? data.cost : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
        });
    }

    initFamilyForm(data?: FamilyPropertyDto) {
        this.formFamily = new FormGroup({
            orderEqualDistribution: new FormControl<boolean>({
                value: data ? data.orderEqualDistribution : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            orderUnequalDistribution: new FormControl<boolean>({
                value: data ? data.orderUnequalDistribution : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            orderDeclaringExempt: new FormControl<boolean>({
                value: data ? data.orderDeclaringExempt : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            orderAllocation: new FormControl<boolean>({
                value: data ? data.orderAllocation : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            familyExclusivePossession: new FormControl<boolean>({
                value: data ? data.familyExclusivePossession : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            exclusiveUseHousehold: new FormControl<boolean>({
                value: data ? data.exclusiveUseHousehold : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            occupationRent: new FormControl<boolean>({
                value: data ? data.occupationRent : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            preservationOrder: new FormControl<boolean>({
                value: data ? data.preservationOrder : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            otherRelief: new FormControl<boolean>({
                value: data ? data.otherRelief : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            otherReliefDetails: new FormControl<string>({
                value: data ? data.otherReliefDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            costThisAction: new FormControl<boolean>({
                value: data ? data.costThisAction : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            claimsUnjustEnrichment: new FormControl<string>({
                value: data ? data.claimsUnjustEnrichment : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
        });
    }

    initDefenceForm(data?: DefenceDto) {
        this.formDefence = new FormGroup({
            reliefSoughtClaims: new FormControl<string>({
                value: data ? data.reliefSoughtClaims : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            contestStatementClaims: new FormControl<string>({
                value: data ? data.contestStatementClaims : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            reasonContestingClaims: new FormControl<string>({
                value: data ? data.reasonContestingClaims : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            anyDetails: new FormControl<string>({
                value: data ? data.anyDetails : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            reliefSoughtProperties: new FormControl<string>({
                value: data ? data.reliefSoughtProperties : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            contestStatementProperties: new FormControl<string>({
                value: data ? data.contestStatementProperties : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            reasonContestingProperties: new FormControl<string>({
                value: data ? data.reasonContestingProperties : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            reliefSoughtUnjustEnrichment: new FormControl<string>({
                value: data ? data.reliefSoughtUnjustEnrichment : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            contestStatementUnjustEnrichment: new FormControl<string>({
                value: data ? data.contestStatementUnjustEnrichment : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            reasonContestingUnjustEnrichment: new FormControl<string>({
                value: data ? data.reasonContestingUnjustEnrichment : '',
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
        if (this.isFirstTime) {
            try {
                if (this.isUpdateResult) {
                    const claimsModel = new OtherClaimsDto(this.form.value);
                    claimsModel.id = this.resultElementId;
                    claimsModel.userId = this.elementUserId;
                    await this._otherClaimsService.updateOtherClaims(claimsModel).toPromise();
                } else {
                    const claimsModel = new OtherClaimsAddModelDto(this.form.value);
                    await this._otherClaimsService.createOtherClaims(claimsModel).toPromise();
                }

                if (this.isUpdateFamilyProperty) {
                    const familyModel = new FamilyPropertyDto(this.formFamily.value);
                    familyModel.id = this.familyPropertyElementId;
                    familyModel.userId = this.elementUserId;
                    await this._familyPropertyService.updateFamilyProperty(familyModel).toPromise();
                } else {
                    const familyModel = new FamilyPropertyDto(this.formFamily.value);
                    await this._familyPropertyService.createFamilyProperty(familyModel).toPromise();
                }

                if (this.isUpdateDefenceResult) {
                    const defenceModel = new DefenceDto(this.formDefence.value);
                    defenceModel.id = this.defenceResultElementId;
                    defenceModel.userId = this.elementUserId;
                    await this._defenceService.updateDefence(defenceModel).toPromise();
                } else {
                    const defenceModel = new DefenceDto(this.formDefence.value);
                    await this._defenceService.createDefence(defenceModel).toPromise();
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
}
