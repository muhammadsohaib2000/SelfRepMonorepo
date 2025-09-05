import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {AppComponentBase} from "../../../shared/app-component-base";
import {Dayjs} from "@node_modules/dayjs";
import {FooterActionType} from "../question-footer/question-footer.component";
import {ConfigurationServiceProxy, CourtsDto, CourtsServiceProxy, GeneralInformationDto, GeneralInformationServiceProxy, LegalProcessDto, LegalProcessServiceProxy, SubscriptionServiceProxy} from "../../../shared/service-proxies/service-proxies";
import {AppConsts, ProvinceOrState} from "../../../shared/AppConsts";
import {MatSelectChange} from "@angular/material/select";
import {QuestionMode, StepAction} from "../../forms/forms.component";
import { SidebarService } from '@app/layout/service/sidebar.service';
import { finalize } from '@node_modules/rxjs/operators';

@Component({
    selector: 'app-customer-general-information',
    templateUrl: './customer-general-information.component.html',
    styleUrls: ['./customer-general-information.component.less']
})
export class CustomerGeneralInformationComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>(); 
    @Output() busy = new EventEmitter<boolean>();  

    isFirstTime = true;

    generalInformationForm: FormGroup;

    countryProvinces: ProvinceOrState[] = [];
    supportedCountries = AppConsts.supportedCountries;

    legalProcess: LegalProcessDto[] = [];

    courts: CourtsDto[] = [];
    courtSelected: CourtsDto;
  
    countrySelected: boolean = false;    
    selectionCompleted : boolean = false;

    /*showCourtinfo: boolean = false;
    showMarriedField: boolean = false;*/

    genderList: string[] = ['Male', 'Female', 'Other'];

    problems = new FormControl([]);

    haveActiveOneTimeSubscription = false;

    isUpdate = false;
    elementId = -1;

    minBirthDate: Date;
    maxBirthDate: Date;

    constructor(
        injector: Injector,
        private readonly generalInformationService: GeneralInformationServiceProxy,
        private readonly legalProcessService: LegalProcessServiceProxy,
        private readonly courtsService: CourtsServiceProxy,
        private sidebarService: SidebarService,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy,
    ) {
        super(injector);
    }

    get todayDate() {
        return new Date()
    }

    async ngOnInit() {
        const today = new Date();
        this.minBirthDate = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
        this.maxBirthDate = new Date(today.getFullYear() - 90, today.getMonth(), today.getDate());

        // check onetime subscription
        this.haveActiveOneTimeSubscription = await this.subscriptionServiceProxy
        .haveActiveOneTimeSubscription()
        .toPromise();
        // check if is form 
        const isFormCompleted = await this.configurationService.getIsFormsCompleted().toPromise();

        // check if previous data exists
        let existingData = await this.generalInformationService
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

        if(this.isFirstTime && existingData && existingData.courtProblem){
            //this.showCourtinfo = true;
            this.problems.setValue(existingData.courtProblem.split(', '));
            
            //if(existingData.courtProblem === 'property') this.showMarriedField = true
        }

        this.legalProcessService
            .getAll("", 0, 4)
            .subscribe((response) =>
            {
                this.legalProcess = response.items;
            });

        this.courtsService.getAll("","", true, 0, 10000)
        .pipe(finalize( ()=> {
            if (this.isFirstTime && existingData && existingData.provinceOrStateOfResidence) {
                this.loadCourts(this.generalInformationForm.value.provinceOrState);
            }
        }))
        .subscribe((result) => {
            this.courts = result.items;

            if (existingData.courtId != -1 && existingData.courtId != null && existingData.courtId != undefined) {
                this.courtSelected = this.courts.find(c => c.id == existingData.courtId);
                this.generalInformationForm.controls['courtAddress'].setValue(this.courtSelected.address);
                this.generalInformationForm.controls['courtName'].setValue(this.courtSelected.name);
            } else {
                this.generalInformationForm.controls['courtAddress'].setValue('');
                this.generalInformationForm.controls['courtName'].setValue('');
            }
        });

        //this.busy.emit(false);
    }

    initForm(data?: GeneralInformationDto) {
        if (data) {
            this.countryProvinces = data.countryOfResidence == 'US' ? AppConsts.unitedStatesProvinces : AppConsts.canadaProvinces;
        }
        this.generalInformationForm = new FormGroup({
            firstName: new FormControl<string>({
                value: data ? data.firstName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            middleName: new FormControl<string>({
                value: data ? data.middleName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            surname: new FormControl<string>({
                value: data ? data.lastName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            country: new FormControl<string>({
                value: data ? data.countryOfResidence : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            provinceOrState: new FormControl<string>({
                value: data ? data.provinceOrStateOfResidence : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            dateOfBirth: new FormControl<Dayjs>({
                value: data ? data.dateOfBirth : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            placeOfBirth: new FormControl<string>({
                value: data ? data.placeOfBirth : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            courtAddress: new FormControl<string>({
                value: data ? data.courtAddress : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            courtName: new FormControl<string>({
                value: data ? data.courtName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            courtId: new FormControl<number>({
                value: data ? data.courtId : -1,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            legalProcess: new FormControl<number>({
                value: data ? data.legalProcess : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            courtProblem: new FormControl<string>({
                value: data ? data.courtProblem : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            isMarried: new FormControl<boolean>({
                value: data ? data.isMarried : null,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),            
            gender: new FormControl<string> ({
                value: data ? data.gender : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            appearAsCourt: new FormControl<string> ({
                value: data ? data.appearAs : 'Applicant',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required])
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
        console.log('General information', 'Save and Exit');
    }

    private async doNext() {
        console.log('General information', 'Next');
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
        this.busy.emit(true);

        // this.generalInformationForm.markAllAsTouched();
        if (this.generalInformationForm.valid) {
            const model = new GeneralInformationDto({
                firstName: (this.generalInformationForm.value.firstName as string),
                middleName: (this.generalInformationForm.value.middleName as string),
                lastName: (this.generalInformationForm.value.surname),
                countryOfResidence: (this.generalInformationForm.value.country as string),
                provinceOrStateOfResidence: (this.generalInformationForm.value.provinceOrState as string),
                dateOfBirth: (this.generalInformationForm.value.dateOfBirth as Dayjs),
                placeOfBirth: (this.generalInformationForm.value.placeOfBirth as string),
                courtAddress: (this.generalInformationForm.value.courtAddress as string),
                courtName: (this.generalInformationForm.value.courtName as string),
                courtId: (this.generalInformationForm.value.courtId as number),
                legalProcess: (this.generalInformationForm.value.legalProcess as number),
                userId: this.appSession.userId,
                id: this.elementId,
                courtProblem: this.problems.value.join(', '),
                isMarried: (this.generalInformationForm.value.isMarried as boolean),
                gender: (this.generalInformationForm.value.gender as string),
                appearAs: (this.generalInformationForm.value.appearAsCourt as string)
            });

            let result = (this.isUpdate ? await this.generalInformationService.update(model).toPromise() : await this.generalInformationService.create(model).toPromise());

            abp.notify.success(this.l('SavedSuccessfully'));
            
            if (this.generalInformationForm.value.provinceOrState as string == "AB")
            {
                this.sidebarService.changeAlbertaState(true);
            }
            
            this.busy.emit(false);
            return !!result?.userId;
        }
    }

    loadProvinces(selection: MatSelectChange) {
        console.log(selection.value);
        this.countrySelected = true;
        this.selectionCompleted = false;
           
        switch (selection.value) {
            case 'CA': {
                this.generalInformationForm.controls['provinceOrState'].reset();
                this.countryProvinces = AppConsts.canadaProvinces;                          
                break;
            }
            case 'US': {
                this.generalInformationForm.controls['provinceOrState'].reset();
                this.countryProvinces = AppConsts.unitedStatesProvinces;                        
                break;
            }
        }
    }    

    loadCourts(selection: MatSelectChange | string) {
        let value: string;
    
        if (selection instanceof MatSelectChange) {
            console.log("Court from MatSelectChange", selection);
            value = selection.value;
        } else {
            console.log("Court from direct value", selection);
            value = selection;
        }
    
        if (this.countrySelected) { 
            this.selectionCompleted = true; 
        }

        console.log("selected value", value);

        this.fillCourts(value);
    }

    fillCourts(state: string) {
        this.courtsService.getAll("","", true, 0, 10000).subscribe((result) => {
            this.courts = result.items.filter(x => x.state == state);            
        });
    }

    loadCourtAddress(selection: MatSelectChange) {
        this.courtSelected = this.courts.find(c => c.id == selection.value);
        this.generalInformationForm.controls['courtAddress'].setValue(this.courtSelected.address);
        this.generalInformationForm.controls['courtName'].setValue(this.courtSelected.name);
    }

    onLegalProcessChange(value: number) {
        const item = this.legalProcess.find(item => item.id === value);
        
        if(!item) return

       /* if(item.name === 'Court Application'){
            this.showCourtinfo = true;
            return;
        }
        
        this.showCourtinfo = false;
        this.showMarriedField = false;*/
    }

    onCourtProblemChange(value: string) {
       // this.showMarriedField = value === "property" ? true : false;
    }
}

