import { HttpClient } from '@angular/common/http';
import { Component, Inject, Injector, OnDestroy, OnInit, Optional } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { AppConsts, Country, ProvinceOrState } from '@shared/AppConsts';
import { ControlInfo, _Mode, _Type, _Utils } from '@shared/components/form-control/form-control.component';
import { API_BASE_URL, FileParameter, LawyerServiceProxy, LawyerDto } from '@shared/service-proxies/service-proxies';
import * as dayjs from 'dayjs';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-lawyers-form',
    templateUrl: './lawyers-form.component.html',
    styleUrls: ['./lawyers-form.component.less']
})
export class LawyersFormComponent extends AppComponentBase implements OnInit, OnDestroy {

    saving = false;
    lawyer: LawyerDto = new LawyerDto();
    checkedRolesMap: { [key: string]: boolean } = {};
    defaultRoleCheckedStatus = false;
    subscriptions: Subscription[] = [];

    fileSelected: boolean;
    fileValue: string = '';

    baseURL: string = '';

    docFile: FileParameter = { data: '', fileName: '' };

    public phoneMask = ['(', /\d/, /\d/, /\d/, ')', '-',/\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/];

    professions = [
        { label: 'Lawyers', value: 'Lawyers'},
        { label: 'Mortgage', value: 'Mortgage'},
        { label: 'Brokers', value: 'Brokers'},
        { label: 'Accountants', value: 'Accountants'},
        { label: 'Other', value: 'Other'}
    ];

    formDefinition = [
        {
            class: 'col-md-12',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'name', display: this.l('LawyerName'), tabindex: '1', value: '',
                    validation: [Validators.required],
                    autocomplete: "name"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'firmName', display: this.l('LawyerFirmName'), tabindex: '2', value: '',
                    validation: [Validators.required],
                    autocomplete: "firmName"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'address', display: this.l('LawyerAddress'), tabindex: '3', value: '',
                    validation: [Validators.required],
                    autocomplete: "address"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.phone, name: 'phoneNumber', display: this.l('LawyerPhoneNumber'), tabindex: '4', value: '',
                    validation: [Validators.required, Validators.pattern(/^[0-9]{10}$/)],
                    autocomplete: "phoneNumber",
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'emailAddress', display: this.l('LawyerEmailAddress'), tabindex: '5', value: '',
                    validation: [Validators.required, Validators.email],
                    autocomplete: "emailAddress"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'website', display: this.l('LawyerWebsite'), tabindex: '6', value: '',
                    validation: [Validators.pattern('^(https?:\\/\\/)?(www\\.)?[a-zA-Z0-9-]+(\\.[a-zA-Z]{2,})+(?:\\/[^\\s]*)?$')],
                    autocomplete: "website"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.select, name: 'country', display: this.l('LawyersCountry'), tabindex: '7', value: 'CA',
                    validation: [Validators.required],
                    autocomplete: "country",
                    options: this.getCountries().map(c => { return { value: c.code, display: c.name } })
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.select, name: 'state', display: this.l('LawyersState'), tabindex: '8', value: '',
                    validation: [Validators.required],
                    autocomplete: "state",
                    options: this.getProvinces('CA').map(c => { return { value: c.code, display: c.name } })
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.select, name: 'profession', display: this.l('LawyersProfession'), tabindex: '9', value: '',
                    validation: [Validators.required],
                    autocomplete: "profession",
                    options: this.professions.map(c => { return { value: c.value, display: c.label } })
                })
            ]
        }
    ];
    formGroup: FormGroup = new FormGroup({});
    lawyerFormControl: FormControl = new FormControl('', [Validators.required]);
    files: File[] = [];

    constructor(
        injector: Injector,
        public _lawyerService: LawyerServiceProxy,
        private _dialogRef: MatDialogRef<LawyersFormComponent>,
        private http: HttpClient,
        @Optional() @Inject(MAT_DIALOG_DATA) public _id: number,
        @Inject(API_BASE_URL) baseUrl?: string) {
        super(injector);
        this.baseURL = baseUrl;
    }

    getProvinces(selection): ProvinceOrState[] {
        switch (selection) {
            case 'CA': {
                return AppConsts.canadaProvinces;
            }
            case 'US': {
                return AppConsts.unitedStatesProvinces;
            }
        }
    }

    getCountries(): Country[] {
        console.log(AppConsts.supportedCountries);
        return AppConsts.supportedCountries;
    }

    addControlByMode(info: ControlInfo): boolean {
        return info.mode === _Mode.any;
    }

    buildFormGroup(): void {
        Object.values(this.formDefinition).forEach((column) => {
            Object.values(column.controls).forEach((info) => {
                if (this.addControlByMode(info)) {
                    _Utils.formGroupAddControls(this.formGroup, info);
                }
            });
        });
        //this.formGroup.addControl('url', this.lawyerFormControl);
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    ngOnInit(): void {
        this.buildFormGroup();
        if (this._id !== 0 && this._id !== undefined) {
            let subscription1 = this._lawyerService.get(this._id).subscribe(result => {
                this.lawyer = result;
                this.formGroup.controls['name'].setValue(this.lawyer.name);
                this.formGroup.controls['firmName'].setValue(this.lawyer.firmName);
                this.formGroup.controls['address'].setValue(this.lawyer.address);
                this.formGroup.controls['phoneNumber'].setValue(this.lawyer.phoneNumber);
                this.formGroup.controls['emailAddress'].setValue(this.lawyer.emailAddress);
                this.formGroup.controls['website'].setValue(this.lawyer.website);
                this.formGroup.controls['country'].setValue(this.lawyer.country);
                this.formGroup.controls['state'].setValue(this.lawyer.state);
                this.formGroup.controls['profession'].setValue(this.lawyer.profession);
            });

            this.subscriptions.push(subscription1);
        }

        let subscriptionCountry = this.formGroup.get('country').valueChanges.subscribe(newValue => {
            var mappedOptions = this.getProvinces(newValue).map(c => { return { value: c.code, display: c.name } });
            this.updateSelectOptions('state', mappedOptions);            
        });
        this.subscriptions.push(subscriptionCountry)
    }

    updateSelectOptions(controlName: string, newOptions: Array<{ value: any, display: string }>) {
        this.formDefinition = JSON.parse(JSON.stringify(this.formDefinition));
        this.formDefinition.forEach(column => {
          column.controls.forEach(control => {
            if (control.name === controlName && control.type === 'select') {
              control.options = newOptions; 
            }
          });
        });
        this.formGroup.get(controlName)?.setValue('');
    }

    getDayjs(date: Date): dayjs.Dayjs {
        return dayjs(date);
    }

    save(): void {
        if (this.formGroup.valid) {
            this.saving = true;
            this.lawyer.name = this.formGroup.controls['name'].value;
            this.lawyer.firmName = this.formGroup.controls['firmName'].value;
            this.lawyer.address = this.formGroup.controls['address'].value;
            this.lawyer.phoneNumber = this.formGroup.controls['phoneNumber'].value;
            this.lawyer.emailAddress = this.formGroup.controls['emailAddress'].value;
            this.lawyer.website = this.formGroup.controls['website'].value;
            this.lawyer.country = this.formGroup.controls['country'].value;
            this.lawyer.state = this.formGroup.controls['state'].value;
            this.lawyer.profession = this.formGroup.controls['profession'].value;
            
            if (this._id !== 0 && this._id !== undefined) {
                this.update();
            } else {
                this.create();
            }
        }
    }

    create(): void {
        let subscription = this._lawyerService
        .create(this.lawyer)
        .pipe(
            finalize(() => {
                this.saving = false;
            })
        )
        .subscribe((response) => {
            this.notify.info(this.l('SavedSuccessfully'));
            this.close(true);
        });
    this.subscriptions.push(subscription);
    }

    update(): void {
        var dto = new LawyerDto();
        dto.id = this._id;
        dto.name = this.lawyer.name;
        dto.firmName = this.lawyer.firmName;
        dto.address = this.lawyer.address;
        dto.phoneNumber = this.lawyer.phoneNumber;
        dto.emailAddress = this.lawyer.emailAddress;
        dto.website = this.lawyer.website;
        dto.country = this.lawyer.country;
        dto.state = this.lawyer.state;
        dto.profession = this.lawyer.profession;
        
        let subscription = this._lawyerService
        .update(dto)
        .pipe(
            finalize(() => {
                this.saving = false;
            })
        )
        .subscribe((response) => {
            this.notify.info(this.l('SavedSuccessfully'));
            this.close(true);
        });
    this.subscriptions.push(subscription);
    }

    close(result: any): void {
        this._dialogRef.close(result);
    }
}
