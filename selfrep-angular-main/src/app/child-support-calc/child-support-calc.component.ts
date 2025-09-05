import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { AppComponentBase } from '@shared/app-component-base';
import { AppConsts, ProvinceOrState } from '@shared/AppConsts';
import { ControlInfo, _Mode, _Type, _Utils } from '@shared/components/form-control/form-control.component';
import { CalculatorInputDto, CalculatorOutputDto, ChildCustody, ChildSupportCalculatorServiceProxy, GeneralInformationDto, GeneralInformationServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { Child } from './child/child.component';

@Component({
    selector: 'app-child-support-calc',
    templateUrl: './child-support-calc.component.html',
    styleUrls: ['./child-support-calc.component.scss']
})
export class ChildSupportCalculatorComponent extends AppComponentBase implements OnInit, OnDestroy {
    subscriptions: Subscription[] = [];
    result: string = "";
    countryProvinces: ProvinceOrState[] = [];
    children: Child[] = [];
    loaded = false;
    formDefinition = [
        {
            class: 'col-md-12',
            groupLabel: 'You',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.number, name: 'your_income', display: this.l('Annual Income'), tabindex: '1', value: '',
                    validation: [Validators.required],
                    autocomplete: "income"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.select, name: 'your_residence', display: this.l('Province or State of residence'), tabindex: '2', value: '',
                    validation: [Validators.required],
                    autocomplete: "residence",
                    options: this.getProvinces('CA').map(c => { return { value: c.code, display: c.name } })
                })
            ]
        },
        {
            class: 'col-md-12',
            groupLabel: 'Other parent',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.number, name: 'spouse_income', display: this.l('Annual Income'), tabindex: '1', value: '',
                    validation: [Validators.required],
                    autocomplete: "income"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.select, name: 'spouse_residence', display: this.l('Province or State of residence'), tabindex: '2', value: '',
                    validation: [Validators.required],
                    autocomplete: "residence",
                    options: this.getProvinces('CA').map(c => { return { value: c.code, display: c.name } })
                })
            ]
        }
    ];
    // members
    formGroup: FormGroup = new FormGroup({});

    constructor(
        injector: Injector, 
        private _calcService: ChildSupportCalculatorServiceProxy, 
        private readonly generalInformationService: GeneralInformationServiceProxy
        ) { super(injector); }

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
    }

    async ngOnInit() {

        await this.getDat();
        this.buildFormGroup();
            this.children.push({
                Custody: ChildCustody._2
            });
        
        this.loaded = true;
    }

    async getDat() {
        let existingData = await this.generalInformationService
            .getByUserId(this.appSession.userId)
            .toPromise();

        this.formDefinition[0].controls[1].value = existingData.provinceOrStateOfResidence;
    }

    ngOnDestroy() {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    close(result: any): void {
    }

    addChild()
    {
        if(this.children.length < 6)
            this.children.push({Custody: ChildCustody._2});
    }

    removeChild()
    {
        if(this.children.length > 1)
            this.children.pop();
    }

    onCustodyChange(child: Child,custody: ChildCustody){
        child.Custody = custody;
    }

    save() {
        if (this.formGroup.valid) {
            const dto = new CalculatorInputDto()
            dto.yourIncome = this.formGroup.controls['your_income'].value;
            dto.spouseIncome = this.formGroup.controls['spouse_income'].value;
            dto.yourResidence = this.formGroup.controls['your_residence'].value;
            dto.spouseResidence = this.formGroup.controls['spouse_residence'].value;
            dto.childrenCustody = this.children.map((c) => {return c.Custody;});
            let subscription1 = this._calcService.calculate(dto).subscribe((result: CalculatorOutputDto) => {
                if (result !== null && result !== undefined) {
                    this.result = result.message;
                }
                this.notify.info(this.l('The amount was calculated.'));
                this.close(true);
            });
            this.subscriptions.push(subscription1);
        }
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
}
