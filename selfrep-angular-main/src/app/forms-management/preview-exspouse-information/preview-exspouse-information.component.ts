import {Component, Input, OnInit} from '@angular/core';
import {ExSpouseInformationDto} from "../../../shared/service-proxies/service-proxies";

@Component({
    selector: 'app-preview-exspouse-information',
    templateUrl: './preview-exspouse-information.component.html',
    styleUrls: ['./preview-exspouse-information.component.less']
})
export class PreviewExspouseInformationComponent implements OnInit {

    @Input() data: ExSpouseInformationDto

    constructor() {
    }

    ngOnInit(): void {
    }

}
