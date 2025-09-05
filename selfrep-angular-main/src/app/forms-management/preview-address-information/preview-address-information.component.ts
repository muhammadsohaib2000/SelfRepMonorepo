import {Component, Input, OnInit} from '@angular/core';
import {Address} from "cluster";
import {AddressInformationDto} from "../../../shared/service-proxies/service-proxies";

@Component({
    selector: 'app-preview-address-information',
    templateUrl: './preview-address-information.component.html',
    styleUrls: ['./preview-address-information.component.less']
})
export class PreviewAddressInformationComponent implements OnInit {

    @Input() data: AddressInformationDto

    constructor() {
    }

    ngOnInit(): void {
    }

}
