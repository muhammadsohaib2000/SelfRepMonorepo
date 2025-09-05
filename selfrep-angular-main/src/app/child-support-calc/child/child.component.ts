import { Component, EventEmitter, Injector, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { AppComponentBase } from '@shared/app-component-base';
import { ControlInfo, _Mode, _Type, _Utils } from '@shared/components/form-control/form-control.component';
import { ChildCustody } from '@shared/service-proxies/service-proxies';

export interface Child{
    Custody: ChildCustody
}

@Component({
    selector: 'app-child',
    templateUrl: './child.component.html',
    styleUrls: ['./child.component.scss']
})
export class ChildComponent extends AppComponentBase implements OnInit {

    @Input('child')
    custody: ChildCustody;

    @Output('custodyChanged')
    custodyChange: EventEmitter<ChildCustody> = new EventEmitter<ChildCustody>();

    formDefinition = [
        {
            class: 'col-md-12',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.buttonToggle, name: 'custody', display: this.l('Custody'), tabindex: '1', value: '',
                    validation: [],
                    autocomplete: "custody",
                    options: [{value: ChildCustody._0, display: this.l('Shared')},
                    {value: ChildCustody._1, display: this.l('You')},
                    {value: ChildCustody._2, display: this.l('Spouse')}]
                })
            ]
        }
    ];
    // members
    formGroup: FormGroup = new FormGroup({});

    constructor(injector: Injector) { super(injector); }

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

    ngOnInit(): void {
        this.buildFormGroup();
        this.formGroup.controls['custody'].setValue(this.custody);
        this.formGroup.controls['custody'].valueChanges.subscribe(() => {
            this.custody = this.formGroup.controls['custody']?.value;
            this.custodyChange.emit(this.custody);
        })
    }

    close(result: any): void {
    }
}
