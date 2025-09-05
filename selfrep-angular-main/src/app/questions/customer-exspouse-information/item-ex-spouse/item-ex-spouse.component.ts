import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import {ExSpouseInformationDto} from "../../../../shared/service-proxies/service-proxies";

@Component({
    selector: 'app-item-ex-spouse',
    templateUrl: './item-ex-spouse.component.html',
    styleUrls: ['./item-ex-spouse.component.less']
})
export class ItemExSpouseComponent implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Input() selected: boolean = false;
    @Input() isFirstTime: boolean = true;
    @Input() data!: ExSpouseInformationDto;
    @Output() action = new EventEmitter<ItemExSpouseAction>()

    constructor() {
    }

    ngOnInit() {
    }

    doSelect() {
        this.action.emit({actionType: ActionType.select, data: this.data});
    }

    doDelete() {
        this.action.emit({actionType: ActionType.delete, data: this.data});
    }

}

export interface ItemExSpouseAction {
    actionType: ActionType;
    data: ExSpouseInformationDto;
}

export enum ActionType {
    select = 'select',
    delete = 'delete'
}
