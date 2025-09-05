import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {ButtonAction} from "../../../../shared/shared.module";

@Component({
  selector: 'app-lp-steps',
  templateUrl: './lp-steps.component.html',
  styleUrls: ['./lp-steps.component.less']
})
export class LpStepsComponent implements OnInit {

    @Output() action = new EventEmitter<ButtonAction>();

    constructor() {
    }

    ngOnInit(): void {
    }

    doGetAccess() {
        this.action.emit(ButtonAction.GetAccess);
    }

}
