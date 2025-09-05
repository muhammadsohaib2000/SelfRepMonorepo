import {Component, Input, OnInit} from '@angular/core';
import {EmploymentInformationDto, EmpType, PaymentFrequency} from "../../../shared/service-proxies/service-proxies";
import {AppConsts} from "../../../shared/AppConsts";

@Component({
    selector: 'app-preview-employment-information',
    templateUrl: './preview-employment-information.component.html',
    styleUrls: ['./preview-employment-information.component.less']
})
export class PreviewEmploymentInformationComponent implements OnInit {

    @Input() data: EmploymentInformationDto;

    get EmpTypeEmployee() {
        return EmpType._0
    }

    get EmpTypeSelfEmployee() {
        return EmpType._1
    }

    get EmpTypeNotEmployed() {
        return EmpType._2
    }

    get EmpTypeRetired() {
        return EmpType._3
    }

    get PFWeekly() {
        return PaymentFrequency._0;
    }
    get PFBiWeekly() {
        return PaymentFrequency._1;
    }
    get PFMonthly() {
        return PaymentFrequency._2;
    }

    constructor() {
    }

    ngOnInit(): void {
    }

}
