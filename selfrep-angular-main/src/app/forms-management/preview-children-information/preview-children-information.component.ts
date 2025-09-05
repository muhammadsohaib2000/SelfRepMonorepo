import {Component, Input, OnInit} from '@angular/core';
import {ChildrenInformationDto} from "../../../shared/service-proxies/service-proxies";

@Component({
    selector: 'app-preview-children-information',
    templateUrl: './preview-children-information.component.html',
    styleUrls: ['./preview-children-information.component.less']
})
export class PreviewChildrenInformationComponent implements OnInit {

    @Input() data: ChildrenInformationDto;

    constructor() {
    }

    ngOnInit(): void {
    }

}
