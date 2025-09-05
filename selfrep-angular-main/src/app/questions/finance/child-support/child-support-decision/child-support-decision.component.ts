import {Component, EventEmitter, Input, Output} from '@angular/core';
import { DecisionType } from '../../../../../shared/service-proxies/service-proxies';
import { MatRadioChange } from '@angular/material/radio';

export interface ChildSupportDecisionAction {
    field: string
    value: DecisionType
}

@Component({
    selector: 'app-child-support-decision',
    templateUrl: './child-support-decision.component.html',
    styleUrls: ['./child-support-decision.component.less']
})
export class ChildSupportDecisionComponent {

    @Input() name: string;
    @Input() value: string;
    @Input() description: string;
    @Output() onSelected = new EventEmitter<ChildSupportDecisionAction>();
    @Input() disabled: boolean;

    select(event: MatRadioChange) {
        this.onSelected.emit({ field: this.name, value: event.value });
    }
}
