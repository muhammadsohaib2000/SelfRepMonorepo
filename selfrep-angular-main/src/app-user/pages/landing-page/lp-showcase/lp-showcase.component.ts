import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {ButtonAction} from "../../../../shared/shared.module";

@Component({
    selector: 'app-lp-showcase',
    templateUrl: './lp-showcase.component.html',
    styleUrls: ['./lp-showcase.component.less']
})
export class LpShowcaseComponent implements OnInit {

    @Output() action = new EventEmitter<ButtonAction>();

    constructor() {
    }

    ngOnInit(): void {
    }

    doGetAccess() {
        this.action.emit(ButtonAction.GetAccess);
    }

}
