import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../../../shared/app-component-base";
import {Dayjs} from "@node_modules/dayjs";
import {FooterActionType} from "../../../question-footer/question-footer.component";
import {AssetsInOutOntarioAddModel, AssetsInOutOntarioDto, AssetsServiceProxy, ConfigurationServiceProxy, SubscriptionServiceProxy} from "../../../../../shared/service-proxies/service-proxies";
import {AppConsts, ProvinceOrState} from "../../../../../shared/AppConsts";
import {MatSelectChange} from "@angular/material/select";
import {QuestionMode, StepAction} from "../../../../forms/forms.component";

@Component({
    selector: 'app-assets-inout-ontario',
    templateUrl: './assets-inout-ontario.component.html',
    styleUrls: ['./assets-inout-ontario.component.less']
})
export class AssetsInOutOfOntarioComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();

    isFirstTime = true;

    assetsInOutOntarioForm: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;
    elementUserId = -1;

    constructor(
        injector: Injector,
        private readonly assetsService: AssetsServiceProxy,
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
        let existingData = await this.assetsService
            .getAssetsInOutOntario()
            .toPromise();

        this.isUpdate = existingData.userid ? true : false;
        this.elementId = existingData.userid ? existingData.id : -1;
        this.elementUserId = existingData.userid ? existingData.userid : -1;

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        this.initForm(existingData.userid ? existingData : undefined);
    }

    initForm(data?: AssetsInOutOntarioDto) {
        this.assetsInOutOntarioForm = new FormGroup({
            marriageDate: new FormControl<Dayjs>({
                value: data ? data.marriageDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            separationDate: new FormControl<Dayjs>({
                value: data ? data.separationDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            cohabitationDate: new FormControl<Dayjs>({
                value: data ? data.cohabitationDate : undefined,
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
        console.log('Assets In and Out of Ontario information', 'Save and Exit');
    }

    private async doNext() {
        console.log('Assets In and Out of Ontario information', 'Next');
        if (this.isFirstTime) {
            const result = await this.save();
            console.log('result>>');
            console.log(result);
            if (result) {
                this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async save() {
        // this.generalInformationForm.markAllAsTouched();
        if (this.assetsInOutOntarioForm.valid) {
            let result = undefined;
            if (this.isUpdate) {
                const model = new AssetsInOutOntarioDto({
                    id: this.elementId,
                    userid: this.elementUserId, 
                    marriageDate: (this.assetsInOutOntarioForm.value.marriageDate as Dayjs),
                    separationDate: (this.assetsInOutOntarioForm.value.separationDate as Dayjs),
                    cohabitationDate: (this.assetsInOutOntarioForm.value.cohabitationDate as Dayjs),            
                })
                result = await this.assetsService.updateAssetsInOutOntario(model).toPromise();
            } else {
                const model = new AssetsInOutOntarioAddModel({
                    marriageDate: (this.assetsInOutOntarioForm.value.marriageDate as Dayjs),
                    separationDate: (this.assetsInOutOntarioForm.value.separationDate as Dayjs),
                    cohabitationDate: (this.assetsInOutOntarioForm.value.cohabitationDate as Dayjs),            
                })
                result = await this.assetsService.createAssetsInOutOntario(model).toPromise();
            }

            abp.notify.success(this.l('SavedSuccessfully'));
            return !!result?.userid;
        }
    }
}

