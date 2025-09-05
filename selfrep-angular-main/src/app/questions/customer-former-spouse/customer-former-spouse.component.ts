import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {QuestionMode, StepAction} from "../../forms/forms.component";
import {ConfigurationServiceProxy, ExSpouseInformationDto, ExSpouseInformationServiceProxy, SpouseInformationDto, SpouseInformationServiceProxy, SubscriptionServiceProxy} from "../../../shared/service-proxies/service-proxies";
import {FooterActionType} from "../question-footer/question-footer.component";
import {Dayjs} from "dayjs";
import {AppConsts, ProvinceOrState} from "../../../shared/AppConsts";
import { MatSelectChange } from '@angular/material/select';
import { isUndefined } from 'lodash';
import { ThisReceiver } from '@angular/compiler';
import { AbpSessionService } from 'abp-ng2-module';

@Component({
    selector: 'app-customer-former-spouse',
    templateUrl: './customer-former-spouse.component.html',
    styleUrls: ['./customer-former-spouse.component.less']
})
export class CustomerFormerSpouseComponent extends AppComponentBase implements OnInit {

    /**
     * fs -> Stand for FormSpouse
     * ft -> Stands for FormTheir
     * fy -> Stands for FormYou
     */

    @Input() mode: QuestionMode = QuestionMode.edit;
    //@Input() visibility: CompVisible = CompVisible.Yes;
    @Output() action = new EventEmitter<StepAction>();
    @Output() busy = new EventEmitter<boolean>();

    isCurrentSpouse: boolean = false;
    theyMarried?: boolean;
    youMarried?: boolean;

    fsForm: FormGroup;
    fsFormYes: FormGroup = new FormGroup({});
    fsFormThey: FormGroup;
    fsFormYou: FormGroup;

    isFirstTime = true;

    countryProvinces: ProvinceOrState[] = [];
    supportedCountries = AppConsts.supportedCountries;
    countrySelected: boolean = false; 

    genderList: string[] = ['Male', 'Female', 'Other'];

    exSpouse: ExSpouseInformationDto[] = [];

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;

    existingData: SpouseInformationDto;

    minBirthDate: Date;
    maxBirthDate: Date;


    constructor(
        injector: Injector,
        private readonly spouseService: SpouseInformationServiceProxy,
        private readonly exSpouseService: ExSpouseInformationServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy
    ) {
        super(injector);
    }

    get todayDate() {
        return new Date()
    }

    async ngOnInit() {
        console.log("Trace here");
        
        const today = new Date();
        this.maxBirthDate = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
        this.minBirthDate = new Date(today.getFullYear() - 90, today.getMonth(), today.getDate());
        
        // check onetime subscription
        this.haveActiveOneTimeSubscription = await this.subscriptionServiceProxy
                .haveActiveOneTimeSubscription()
                .toPromise();
        const isFormCompleted = await this.configurationService.getIsFormsCompleted().toPromise();

        this.existingData = await this.spouseService.get().toPromise();
       
        if (this.existingData.id >= 0) {
            this.isCurrentSpouse = this.existingData.isCurrentSpouse ?? false;
        } else {
            this.isCurrentSpouse = false;
        }
        this.exSpouse = await this.exSpouseService.getByUserId(abp.session.userId).toPromise();
        
        this.isUpdate = this.existingData.id > 0 ? true : false;
        this.elementId = this.existingData.userId ? this.existingData.id : -1;
       
        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        this.initForm(this.isUpdate ? this.existingData : undefined);
    }

    initForm(data?: SpouseInformationDto) {
        console.log('Init form data', data)
        this.fsForm = new FormGroup({
            isCurrentSpouse: new FormControl({
                value: this.isCurrentSpouse,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, Validators.required),
        });
        /* if (data) {
            console.log('Data present', data)
            if (this.isCurrentSpouse) {
                this.initYesFrom(data)
            }
        } */

        if (data) {
            this.countryProvinces = data.countryOfResidence == 'US' ? AppConsts.unitedStatesProvinces : AppConsts.canadaProvinces;
        }
        this.fsFormYes = new FormGroup({
            fsFullName: new FormControl({
                value: data ? data.spouseName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
                }, [Validators.required]),
            fsDateOfBirth: new FormControl({
                value: data ? data.birthDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsBirthPlace: new FormControl({
                value: data ? data.placeOfBirth : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsCurrentAddress: new FormControl({
                value: data ? data.currentAddress : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsCountry: new FormControl({
                value: data ? data.countryOfResidence : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsProvinceOrState: new FormControl({
                value: data ? data.provinceOrStateOfResidence : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsTimeLivingInAddress: new FormControl({
                value: data ? data.timeLivingInAddress : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsPhoneNumber: new FormControl({
                value: data ? data.phoneNumber : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.pattern(AppConsts.usCanadaPhoneNumberRegex)]),
            fsCellPhoneNumber: new FormControl({
                value: data ? data.cellPhoneNumber : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.pattern(AppConsts.usCanadaPhoneNumberRegex)]),
            fsEmailAddress: new FormControl({
                value: data ? data.emailAddress : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.pattern(AppConsts.emailRegex)]),
            theyMarried: new FormControl({
                value: data ? data.werePreviouslyMarried : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            youMarried: new FormControl({
                value: data ? data.wereYouPreviouslyMarried : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            gender: new FormControl ({
                value: data ? data.gender : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),            
        });
        if (data?.werePreviouslyMarried) {
            this.theyMarried = true;
            this.initTheyForm(data);
        }
        if (data?.wereYouPreviouslyMarried) {
            this.youMarried = true;
            this.initYouForm(data);
        }

        this.busy.emit(false);
    }

    initYesFrom(data?: SpouseInformationDto) {        
        /*
        if (data) {
            this.countryProvinces = data.countryOfResidence == 'US' ? AppConsts.unitedStatesProvinces : AppConsts.canadaProvinces;
        }
        this.fsFormYes = new FormGroup({
            fsFullName: new FormControl({
                    value: this.exSpouse[0].birthName.toString() ?? '',
                    disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
                }, [Validators.required]),
            fsDateOfBirth: new FormControl({
                value: data ? data.birthDate : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsBirthPlace: new FormControl({
                value: data ? data.placeOfBirth : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsCurrentAddress: new FormControl({
                value: this.exSpouse[0].address.toString() ?? '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsCountry: new FormControl({
                value: data ? data.countryOfResidence : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsProvinceOrState: new FormControl({
                value: data ? data.provinceOrStateOfResidence : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsTimeLivingInAddress: new FormControl({
                value: data ? data.timeLivingInAddress : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fsPhoneNumber: new FormControl({
                value: data ? data.phoneNumber : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.pattern(AppConsts.usCanadaPhoneNumberRegex)]),
            fsCellPhoneNumber: new FormControl({
                value: data ? data.cellPhoneNumber : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.pattern(AppConsts.usCanadaPhoneNumberRegex)]),
            fsEmailAddress: new FormControl({
                value: data ? data.emailAddress : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.pattern(AppConsts.emailRegex)]),
            theyMarried: new FormControl({
                value: data ? data.werePreviouslyMarried : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            youMarried: new FormControl({
                value: data ? data.wereYouPreviouslyMarried : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            gender: new FormControl ({
                value: data ? data.gender : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),            
        });
        if (data?.werePreviouslyMarried) {
            this.theyMarried = true;
            this.initTheyForm(data);
        }
        if (data?.wereYouPreviouslyMarried) {
            this.youMarried = true;
            this.initYouForm(data);
        }*/
    }

    initTheyForm(data?: SpouseInformationDto) {
        this.fsFormThey = new FormGroup({
            ftDivorced: new FormControl({
                value: data ? data.werePreviouslyDivorced : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            ftCityOfDivorceOrder: new FormControl({
                value: data ? data.previousDivorceOrderCity : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required])
        })
    }

    initYouForm(data?: SpouseInformationDto) {
        this.fsFormYou = new FormGroup({
            fyDivorced: new FormControl({
                value: data ? data.wereYouPreviouslyDivorced : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fyDateOfDivorce: new FormControl({
                value: data ? data.yourDateOfDivorce : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            fyCityOfDivorceOrder: new FormControl({
                value: data ? data.yourPreviousDivorceOrderCity : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required])
        })
    }

    async toggleMarriedToSpouse() {
        if (this.fsForm.value.isCurrentSpouse) {
            this.initYesFrom(this.isUpdate ? this.existingData : undefined);
        }else{
            //this.fsFormYes = undefined;
        }
        this.isCurrentSpouse = this.fsForm.value.isCurrentSpouse;
    }

    toggleTheyMarried() {
        console.log(this.fsFormYes.value.theyMarried);
        console.log(this.fsFormYes);
        if (this.fsFormYes.value.theyMarried) {
            this.initTheyForm();
        } else {
            this.fsFormThey = undefined;
        }
        this.theyMarried = this.fsFormYes.value.theyMarried;
    }

    toggleYouMarried() {
        console.log(this.fsFormYes.value.youMarried);
        console.log(this.fsFormYes);
        if (this.fsFormYes.value.youMarried) {
            this.initYouForm();
        } else {
            this.fsFormYou = undefined;
        }
        this.youMarried = this.fsFormYes.value.youMarried;
    }
    
    toggleYouDivorced() {
        const isDivorced = this.fsFormYou.get('fyDivorced')?.value;
        if (!isDivorced) {
          this.fsFormYou.get('fyDateOfDivorce')?.reset();
          this.fsFormYou.get('fyCityOfDivorceOrder')?.reset();
        }
      }
      
    async captureAction(actionType: FooterActionType) {
        switch (actionType) {
            case FooterActionType.Previous: {
                this.action.emit(StepAction.Previous);
                break;
            }
            case FooterActionType.Next: {
                await this.doNext();
                break;
            }
        }
    }

    private async doNext() {
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                this.ngOnInit()
            } else return;
        }
        this.action.emit(StepAction.Next)
    }

    private async save() {
        if (this.fsForm.value.isCurrentSpouse == true) {
            if (this.fsFormYes.value.fsPhoneNumber == "" && this.fsFormYes.value.fsCellPhoneNumber == "") {
                this.notify.info("At least one phone number is required");
                return false;
            }
        }
        
        if ((this.fsForm.valid && this.fsForm.value.isCurrentSpouse == false) || 
        (this.fsForm.valid && (this.fsFormYes == undefined || this.fsFormYes.valid) && 
        (this.fsFormThey == undefined || this.fsFormThey.valid) && 
        (this.fsFormYou == undefined || this.fsFormYou.valid))
        ) {
            console.log("Salvando!!...");
            const model = new SpouseInformationDto({
                isCurrentSpouse: this.fsForm.value.isCurrentSpouse,
                spouseName: this.fsFormYes ? this.fsFormYes.value.fsFullName : '',
                birthDate: this.fsFormYes ? this.fsFormYes.value.fsDateOfBirth : undefined,
                placeOfBirth: this.fsFormYes ? this.fsFormYes.value.fsBirthPlace : '',
                currentAddress: this.fsFormYes ? this.fsFormYes.value.fsCurrentAddress : '',
                countryOfResidence: this.fsFormYes ? this.fsFormYes.value.fsCountry : '',
                provinceOrStateOfResidence: this.fsFormYes ? this.fsFormYes.value.fsProvinceOrState : '',
                timeLivingInAddress: this.fsFormYes ? this.fsFormYes.value.fsTimeLivingInAddress : 0,
                phoneNumber: this.fsFormYes ? this.fsFormYes.value.fsPhoneNumber : '',
                cellPhoneNumber: this.fsFormYes ? this.fsFormYes.value.fsCellPhoneNumber : '',
                emailAddress: this.fsFormYes ? this.fsFormYes.value.fsEmailAddress : '',
                werePreviouslyMarried: this.fsFormYes ? this.fsFormYes.value.theyMarried : false,
                wereYouPreviouslyMarried: this.fsFormYes ? this.fsFormYes.value.youMarried : false,                
                werePreviouslyDivorced: this.fsFormThey ? this.fsFormThey.value.ftDivorced : false,
                previousDivorceOrderCity: this.fsFormThey ? this.fsFormThey.value.ftCityOfDivorceOrder : '',
                wereYouPreviouslyDivorced: this.fsFormYou ? this.fsFormYou.value.fyDivorced : false,
                yourPreviousDivorceOrderCity: this.fsFormYou ? this.fsFormYou.value.fyCityOfDivorceOrder : '',
                yourDateOfDivorce: this.fsFormYou ? this.fsFormYou.value.fyDateOfDivorce : undefined,
                userId: this.appSession.userId,
                id: this.elementId,
                gender: this.fsFormYes ? this.fsFormYes.value.gender : ''
            });

            const result = (this.isUpdate ? await this.spouseService.update(model).toPromise() : await this.spouseService.create(model).toPromise());
            abp.notify.success(this.l('SavedSuccessfully'));
            return !!result?.userId;
        }

        return false;
    }

    loadProvinces(selection: MatSelectChange) {
        console.log(selection.value);
        this.countrySelected = true;
        //this.selectionCompleted = false;
           
        switch (selection.value) {
            case 'CA': {
                this.fsFormYes.controls['fsProvinceOrState'].reset();
                this.countryProvinces = AppConsts.canadaProvinces;                          
                break;
            }
            case 'US': {
                this.fsFormYes.controls['fsProvinceOrState'].reset();
                this.countryProvinces = AppConsts.unitedStatesProvinces;                        
                break;
            }
        }
    }
}
