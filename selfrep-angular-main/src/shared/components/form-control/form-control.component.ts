import { Color } from '@angular-material-components/color-picker';
import { AfterContentInit, AfterViewInit, Component, Injector, Input, OnChanges, OnInit, Renderer2, SimpleChanges, ViewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { AppComponentBase } from '@shared/app-component-base';
import * as dayjs from 'dayjs';
@Component({
    selector: 'app-form-control',
    templateUrl: './form-control.component.html',
    styleUrls: ['./form-control.component.scss']
})
export class FormControlComponent extends AppComponentBase implements OnInit, OnChanges, AfterViewInit, AfterContentInit {
    @ViewChild('_viewRef') _viewRef: any;
    @Input() controlInfo: ControlInfo = null;
    @Input() formGroup: FormGroup = null;
    // attributes
    name: string;
    display?: string;
    tabindex?: string;
    readonly?: boolean;
    required?: any = undefined;
    autocomplete?: string;
    disabled: boolean;
    options?: any[];
    // definition
    type: _Type;
    validation?: any;
    autoFocus?: boolean;
    nexControl?: string;
    clear?: boolean;
    // ui
    control: FormControl = null;
    secret: boolean = true;
    disableDatePicker: boolean = false;
    // dateTime control, date part.
    minDate?: string;
    maxDate?: string;
    // dateTime control, time part.
    showSpinners?: boolean;
    showSeconds?: boolean;
    stepHour?: number = 1;
    stepMinute?: number = 1;
    stepSecond?: number = 1;
    touchUi?: boolean;
    color?: string;
    enableMeridian?: boolean;
    disableMinute?: boolean;
    hideTime?: boolean;
    // dateRange control
    displayRange?: string;
    name2: string;
    value2: any;
    display2?: string;
    // number
    step?: any = 'any';
    // constructor
    constructor(
        injector: Injector,
        private _renderer: Renderer2) {
        super(injector);
    }
    // events
    ngOnInit(): void { }
    ngOnChanges(changes: SimpleChanges): void {
        if (this.controlInfo && !this.control) {
            // attributes
            this.name = this.controlInfo.name;
            this.display = this.controlInfo.display;
            this.tabindex = this.controlInfo.tabindex;
            this.readonly = this.controlInfo.readonly;
            this.autocomplete = this.controlInfo.autocomplete;
            this.disabled = this.controlInfo.disabled;
            this.options = this.controlInfo.options;
            // definition
            this.type = this.controlInfo.type;
            this.validation = this.controlInfo.validation;
            this.autoFocus = this.controlInfo.autoFocus;
            this.nexControl = this.controlInfo.nextControl;
            this.clear = this.controlInfo.clear;
            // configure control
            this.control = this.formGroup.get(this.name) as FormControl;
            if (this.validation) {
                if (this.disabled || this.readonly) {
                    this.control.setValidators(null);
                    this.control.updateValueAndValidity();
                }
                this.required = Object.values(this.validation).includes(Validators.required);
            }
            if (this.type === _Type.date) {
                if (this.disabled || this.readonly) {
                    this.disableDatePicker = true;
                }
            }
            if (this.type === _Type.dateTime) {
                // specifit for Date-Time control
                let info = this.controlInfo as ControlDateTimeInfo;
                // dateTime control, date part.
                this.minDate = info.minDate;
                this.maxDate = info.maxDate;
                // dateTime control, time part.
                this.showSpinners = info.showSpinners;
                this.showSeconds = info.showSeconds;
                this.stepHour = info.stepHour;
                this.stepMinute = info.stepMinute;
                this.stepSecond = info.stepSecond;
                this.touchUi = info.touchUi;
                this.color = info.color;
                this.enableMeridian = info.enableMeridian;
                this.disableMinute = info.disableMinute;
                this.hideTime = info.hideTime;
                this.dateFilter = info.dateFilter;
            }
            if (this.type === _Type.dateRange) {
                // specifit for Date-Time control
                let info = this.controlInfo as ControlDateRangeInfo;
                // date range
                this.displayRange = info.displayRange;
                this.display2 = info.display2;
                this.name2 = info.name2;
                this.dateFilter = info.dateFilter;
            }
            if (this.type === _Type.number) {
                this.step = this.controlInfo.step;
            }
        }
    }
    ngAfterViewInit(): void {
        this.control['_viewRef'] = this._viewRef;
    }
    ngAfterContentInit(): void {
        if (this.autoFocus) {
            setTimeout(() => {
                this.setFocus(this.name);
            });
        }
    }
    keydownTab($event: any): void {
        if ($event && this.nexControl) {
            $event.preventDefault();
            this.setFocus(this.nexControl);
        }
    }
    clearValue($event: any): void {
        if ($event) {
            this.control.setValue(null);
        }
    }
    validatePhoneInput(event: KeyboardEvent) {
        const input = event.target as HTMLInputElement;
        const currentValue = input.value || '';
        const isDigitPressed = /^[0-9]$/.test(event.key);
        const isNavigationKey = [
          'Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'
        ].includes(event.key);
      
        if (isNavigationKey) {
          return; 
        }
      
        if (!isDigitPressed || (currentValue.length >= 10 && !isNavigationKey)) {
          event.preventDefault();
        }
      }
    // methods
    setFocus(name: string): void {
        let controlRef = this.formGroup.get(name) && this.formGroup.get(name)['_viewRef'];
        if (controlRef && typeof controlRef.focus && controlRef.constructor && controlRef.constructor.name) {
            console.log('debug__ control name: ' + controlRef);
            if (controlRef.constructor.name === 'MatCheckbox') {
                controlRef.focus();
                return;
            }
            if (controlRef.constructor.name === 'MatSelect') {
                controlRef.focus();
                return;
            }
        }
        try {
            let element = this._renderer.selectRootElement(`#${name}`);
            if (element && typeof element.focus) {
                element.focus();
            }
        } catch {
            // do nothing ignore set focus.
        }
    }
    isType(type: string) {
        return this.type === type;
    }
    setOptions(options: any[]): void {
        this.options = options;
    }
    dateFilter = (d: dayjs.Dayjs | null): boolean => {
        return true;
    };
    getErrors(): string {
        let errorArray: string[] = []
        if (!this.control.errors) return;
        // check for errors
        let errors: ValidationErrors = this.control.errors;
        if (!errors || errors.count === 0) {
            return '';
        } else {
            // DEBUG, keep to easy see new ValidationError types
        }
        // default validators
        if (errors.required) {
            errorArray.push(`${this.display} ${this.l('IsRequired')}.`);
        }
        if (errors.email) {
            errorArray.push(`${this.display} ${this.l('IvalidEmailAddress')}.`);
        }
        if (errors.minlength) {
            errorArray.push(`${this.display} ${this.l('MinimunLengthIs')} ${errors.minlength.requiredLength}.`);
        }
        if (errors.maxlength) {
            errorArray.push(`${this.display} ${this.l('MaximunLengthIs')} ${errors.maxlength.requiredLength}.`);
        }
        // custom validators
        if (errors.patternError && !errors.patternError.valid) {
            errorArray.push(`${this.l(errors.patternErrorName)}.`);
        }
        if (errors.crossEqualValue && !errors.crossEqualValue.valid) {
            errorArray.push(`${errors.crossDisplay} ${this.l('And')} ${this.display} ${this.l('ValuesMustMatch')}.`);
        }
        return errorArray.join('; ');
    }
}
// layout modes
export enum _Mode {
    any = 'any',
    create = 'create',
    edit = 'edit'
}
// control types
export enum _Type {
    text = 'text',
    email = 'email',
    password = 'password',
    textarea = 'textarea',
    date = 'date',
    dateRange = 'dateRange',
    dateTime = 'dateTime',
    checkbox = 'checkbox',
    radio = 'radio',
    select = 'select',
    selectMultiple = 'selectMultiple',
    color = 'color',
    buttonToggle = 'buttonToggle',
    buttonToggleMultiple = 'buttonToggleMultiple',
    number = 'number',
    phone = 'phone'
}
// basic controls
export class ControlInfo implements IControlInfo {
    // attributes
    name: string;
    value: any = null;
    options?: any[];
    display?: string;
    tabindex?: string;
    readonly?: boolean = false;
    autocomplete?: string = 'off';
    disabled?: boolean = false;
    // definition
    type: _Type = null;
    mode?: _Mode = null;
    autoFocus?: boolean;
    nextControl?: string;
    validation?: any = [];
    clear?: boolean = true;
    step?: any;
    hidden?: boolean = false;
    textMask?: string;
    constructor(data?: IControlInfo) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property)) {
                    (<any>this)[property] = (<any>data)[property];
                }
            }
        }
    }
}
export class IControlInfo {
    // attributes, ref: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input
    name: string;
    value: any; // not used here.
    options?: any[];
    display?: string;
    tabindex?: string;
    readonly?: boolean;
    autocomplete?: string;
    disabled?: boolean; // read 'Usage Notes', ref: https://angular.io/api/forms/FormControl
    // definition
    type: _Type;
    mode?: _Mode; // not used here.
    validation?: any;
    autoFocus?: boolean;
    nextControl?: string;
    clear?: boolean;
    step?: any;
    hidden?: boolean;
    textMask?: string;
}
// dateTime control
export class ControlDateTimeInfo extends ControlInfo implements IControlDateTimeInfo {
    // ref: https://www.npmjs.com/package/@angular-material-components/datetime-picker
    // dateTime control, date part.
    minDate?: string;
    maxDate?: string;
    // dateTime control, time part.
    showSpinners?: boolean;
    showSeconds?: boolean;
    stepHour?: number = 1;
    stepMinute?: number = 1;
    stepSecond?: number = 1;
    touchUi?: boolean;
    color?: string;
    enableMeridian?: boolean;
    disableMinute?: boolean;
    hideTime?: boolean;
    //used to disable specifed dates (example in request detail)
    dateFilter?= (d: dayjs.Dayjs | null): boolean => { return true; }
    constructor(data?: IControlDateTimeInfo) {
        super();
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property)) {
                    (<any>this)[property] = (<any>data)[property];
                }
            }
        }
    }
}
export class IControlDateTimeInfo extends IControlInfo {
    // dateTime control, date part.
    minDate?: string;
    maxDate?: string;
    // dateTime control, time part.
    showSpinners?: boolean;
    showSeconds?: boolean;
    stepHour?: number = 1;
    stepMinute?: number = 1;
    stepSecond?: number = 1;
    touchUi?: boolean;
    color?: string;
    enableMeridian?: boolean;
    disableMinute?: boolean;
    hideTime?: boolean;
    //used to disable specifed dates (example in request detail)
    dateFilter?= (d: dayjs.Dayjs | null): boolean => { return true; }
}
// dateRange control
export class ControlDateRangeInfo extends ControlInfo implements IControlDateRangeInfo {
    // ref: https://material.angular.io/components/datepicker/overview#date-range-input-forms-integration
    // dateTime control, date part.
    displayRange?: string;
    name2: string;
    value2: any;
    display2?: string;
    //used to disable specifed dates (example in request detail)
    dateFilter?= (d: dayjs.Dayjs | null): boolean => { return true; }
    constructor(data?: IControlDateRangeInfo) {
        super();
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property)) {
                    (<any>this)[property] = (<any>data)[property];
                }
            }
        }
    }
}
export class IControlDateRangeInfo extends IControlInfo {
    // range display
    displayRange?: string;
    // end date related
    name2: string;
    value2: any;
    display2?: string;
    //used to disable specifed dates (example in request detail)
    dateFilter?= (d: dayjs.Dayjs | null): boolean => { return true; }
}
// regex patters
export class _Pattern {
    public static password = '(?=^.{8,}$)(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?!.*\\s)[0-9a-zA-Z!@#$%^&*()]*$';
    public static email = '^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{1,})+$'; // TODO: revew this regex
    public static phoneNumber = '[- +()0-9]{6,}';
    public static colorHex = '^#([0-9a-f]{3}|[0-9a-f]{6})$';
    public static integerPattern = '^[0-9]*$';
    public static numberOnly = '^\[0-9]+$';
    public static decimals = '^\-?[0-9]+(\.[0-9]{1,5})?$';
    public static website = '(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9]+\.[^\s]{2,}|www\.[a-zA-Z0-9]+\.[^\s]{2,})';
}
// custom validators
export class _Validators {
    /**
    * validation, pattern value match with error name (FormControl level)
    * @param pattern pattern to match
    * @param errorName error name
    */
    public static pattern(pattern: string, errorName: string): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            if (control.value && !control.value.toString().match(pattern)) {
                // define, ValidationError:'patternError', Parameter:'patternErrorName'
                return { patternError: true, patternErrorName: errorName };
            } else {
                return null;
            }
        };
    }
    /**
    * validation, cross controls value match (FormGroup level)
    * @param crossName control name to compare
    * @param crossDisplay control display name to compare
    * @param comparingName comparing control, errors are show in this control
    */
    public static crossEqualValue(crossName: string, crossDisplay: string, comparingName: string): ValidatorFn {
        return (formGroup: FormGroup): ValidationErrors | null => {
            const crossControl = formGroup.contains(crossName) ? formGroup.controls[crossName] : null;
            const comparingControl = formGroup.contains(comparingName) ? formGroup.controls[comparingName] : null;
            if (!comparingControl || comparingControl.errors && !comparingControl.errors.crossEqualValue || !crossControl) {
                return;
            }
            if (crossControl.value !== comparingControl.value) {
                // define, ValidationError:'crossEqualValue', Parameter:'crossDisplay'
                comparingControl.setErrors({ crossEqualValue: true, crossDisplay: crossDisplay });
            } else {
                comparingControl.setErrors(null);
            }
        };
    }
    /**
     * get all FormGroup ValidationErrors
     * @param formGroup FormGroup
     */
    public static getFormValidationErrors(formGroup: FormGroup): any {
        const result = [];
        Object.keys(formGroup.controls)?.forEach(keyControl => {
            const controlErrors: ValidationErrors = formGroup.get(keyControl).errors;
            if (controlErrors) {
                Object.keys(controlErrors)?.forEach(keyError => {
                    result.push({
                        'control': keyControl,
                        'error': keyError,
                        'value': controlErrors[keyError]
                    });
                });
            }
        });
        return result;
    }
}
// value casting
export class _Casting {
    public static colorFieldsPatchValue(formGroup, model, definition) {
        let fields: string[] = this.getTypeFields(definition, "color");
        fields?.forEach(field => {
            if (model[field])
                formGroup.controls[field].setValue(this.getColorFromStringHex(formGroup.controls[field].value));
        });
        return formGroup;
    }
    public static getStrFromColor(model, definition) {
        let fields: string[] = this.getTypeFields(definition, "color");
        fields?.forEach(field => {
            if (model[field]) model[field] = model[field]["hex"];
        });
        return model;
    }
    static getColorFromString(textColor: string): Color {
        let s = textColor.substring(5, textColor.length - 1)
        let a = s.split(",");
        return new Color(<number><unknown>a[0], <number><unknown>a[1], <number><unknown>a[2], <number><unknown>a[3]);
    }
    static getColorFromStringHex(hex: string): Color {
        const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
        hex = hex.replace(shorthandRegex, (m, r, g, b) => {
            return r + r + g + g + b + b;
        });
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? new Color(
            parseInt(result[1], 16),
            parseInt(result[2], 16),
            parseInt(result[3], 16)
        ) : null;
    }
    public static gridPatchColor(data: any[], columns) {
        data?.forEach(element => {
            columns?.forEach(column => {
                if (element[column] != "" && element[column] != null) {
                    element[column] = _Casting.getColorFromStringHex(element[column])['rgba'];
                }
            });
        });
        return data;
    }
    static getTypeFields(definition: [], type: string): string[] {
        let fields: string[] = [];
        definition?.forEach(element => {
            let controls: [] = element["controls"];
            controls?.forEach(control => {
                if (control["type"] == type) fields.push(control["name"])
            });
        });
        return fields;
    }
    static hexToRgb(hex) {
        const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
        hex = hex.replace(shorthandRegex, (m, r, g, b) => {
            return r + r + g + g + b + b;
        });
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
}
// reactive FormGroup
export class _Utils {
    public static formGroupAddControls(formGroup: FormGroup, info: ControlInfo) {
        if (info instanceof ControlDateRangeInfo) {
            this.formGroupAddControl(formGroup, info, info.name, info.value)
            this.formGroupAddControl(formGroup, info, info.name2, info.value2)
        } else if (info instanceof ControlInfo) {
            this.formGroupAddControl(formGroup, info, info.name, info.value);
        }
    }
    public static formGroupAddControl(formGroup: FormGroup, info: ControlInfo, name: string, value: any) {
        const control: FormControl = info.validation ?
            new FormControl({ value: value, disabled: info.disabled }, info.validation) :
            new FormControl({ value: value, disabled: info.disabled });
        formGroup.addControl(name, control);
    }
    public static setOptions(
        formDefinition,
        name: string,
        data: any[],
        value,
        display) {
        let options = [];
        formDefinition?.forEach((definition, d) => {
            let controls = definition["controls"];
            controls?.forEach((control, c) => {
                if (control["name"] == name) {
                    data?.forEach(d => {
                        options.push({ value: d[value], display: d[display] })
                    });
                    control["options"] = options;
                }
            });
        });
        return formDefinition;
    }
    public static setAttribute(
        formDefinition,
        name: string,
        attribute: string,
        value: any) {
        formDefinition?.forEach((definition, d) => {
            let controls = definition["controls"];
            controls?.forEach((control, c) => {
                if (control["name"] == name) {
                    control[attribute] = value;
                }
            });
        });
        return formDefinition;
    }
}
