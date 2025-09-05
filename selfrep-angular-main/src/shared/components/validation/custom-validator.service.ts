import { Injectable } from '@angular/core';
import { FormControl } from '@node_modules/@angular/forms';
/**
 * Custom validator for time fields
 * @param control
 */
@Injectable({
  providedIn: 'root'
})
export class CustomValidatorService {
    constructor() { }
    static timeValidator(control: FormControl) {
        if (control.value) {
            // remove mask underline chars & split hours and minutes
            let parts = control.value.replace('_', '').split(':');
            let hours = parseInt(parts[0]);
            if (hours > 23) {
                return { invalidBirthday: true };
            }
            let minutes = parseInt(parts[1]);
            if (minutes > 59) {
                return { invalidBirthday: true };
            }
        }
        return null;
    }
}
