import {Component, Input, OnInit} from '@angular/core';
import {GeneralInformationDto} from "../../../shared/service-proxies/service-proxies";
import { AppConsts, ProvinceOrState } from '@shared/AppConsts';

@Component({
    selector: 'app-preview-general-information',
    templateUrl: './preview-general-information.component.html',
    styleUrls: ['./preview-general-information.component.less']
})
export class PreviewGeneralInformationComponent implements OnInit {

    @Input() data!: GeneralInformationDto

    supportedCountries = AppConsts.supportedCountries;
    country = "";
    province = "";
    // countryProvinces: ProvinceOrState[] = [];

    constructor() {
    }

    ngOnInit(): void {
        this.country = this.supportedCountries.find(c => c.code === this.data.countryOfResidence).name;

        let provinces = this.data.countryOfResidence == 'US' ? AppConsts.unitedStatesProvinces : AppConsts.canadaProvinces;
        this.province = provinces.find(p => p.code === this.data.provinceOrStateOfResidence).name;

    }

}
