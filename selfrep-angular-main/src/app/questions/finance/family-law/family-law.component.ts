import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    ConfigurationServiceProxy,
    FamilyLawAddModel,
    FamilyLawDto,
    FamilyLawServiceProxy,
    SubscriptionServiceProxy,
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../../question-footer/question-footer.component';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-family-law',
    templateUrl: './family-law.component.html',
    styleUrls: ['./family-law.component.less']
})
export class FamilyLawComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;

    form: FormGroup;

    subscriptions: Subscription[] = [];

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

    constructor(
        injector: Injector,
        private readonly _familyLawService: FamilyLawServiceProxy,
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

        const result = await this._familyLawService.geFamilyLaw().toPromise();  
    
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
        }
    }

    initForm(data?: FamilyLawDto) {
        this.form = new FormGroup({
            agreeWithList: new FormControl<boolean>({
                value: data ? data.agreeWithList : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            agreeList: new FormControl<string>({
                value: data ? data.agreeList : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            disagreeWithList: new FormControl<boolean>({
                value: data ? data.disagreeWithList : false,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            disagreeList: new FormControl<string>({
                value: data ? data.disagreeList : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            summarizeAgreeOrDisagree: new FormControl<string>({
                value: data ? data.summarizeAgreeOrDisagree : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            evidencesReponse: new FormControl<string>({
                value: data ? data.evidencesReponse : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            summarizeAsking: new FormControl<string>({
                value: data ? data.summarizeAsking : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, []),
            additionalEvidences: new FormControl<string>({
                value: data ? data.additionalEvidences : '',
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

                if (this.isUpdate) {
                    const familyLawModel = new FamilyLawAddModel(this.form.value);
                    await this._familyLawService.updateFamilyLaw(familyLawModel).toPromise();
                } else {
                    const familyLawModel = new FamilyLawAddModel(this.form.value);
                    await this._familyLawService.createFamilyLaw(familyLawModel).toPromise();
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
