import {Component, Input, OnInit} from '@angular/core';
import {SpouseInformationDto} from "../../../shared/service-proxies/service-proxies";

@Component({
    selector: 'app-preview-respondent-info',
    templateUrl: './preview-respondent-info.component.html',
    styleUrls: ['./preview-respondent-info.component.less']
})
export class PreviewRespondentInfoComponent implements OnInit {

    @Input() data: SpouseInformationDto;

    constructor() {
    }

    ngOnInit(): void {
    }

}
