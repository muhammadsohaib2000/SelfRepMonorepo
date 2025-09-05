import {Component, Input, OnInit} from '@angular/core';
import {PreviousCourtInformationDto} from "../../../shared/service-proxies/service-proxies";

@Component({
    selector: 'app-preview-previous-information',
    templateUrl: './preview-previous-information.component.html',
    styleUrls: ['./preview-previous-information.component.less']
})
export class PreviewPreviousInformationComponent implements OnInit {

    @Input() data: PreviousCourtInformationDto

    constructor() {
    }

    ngOnInit(): void {
    }

}
