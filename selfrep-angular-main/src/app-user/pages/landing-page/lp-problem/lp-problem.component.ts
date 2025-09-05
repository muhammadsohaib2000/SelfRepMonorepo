import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {ButtonAction} from "../../../../shared/shared.module";

@Component({
  selector: 'app-lp-problem',
  templateUrl: './lp-problem.component.html',
  styleUrls: ['./lp-problem.component.less']
})
export class LpProblemComponent implements OnInit {

    @Output() action = new EventEmitter<ButtonAction>();

    constructor() {
    }

    ngOnInit(): void {
    }

    doGetAccess() {
        this.action.emit(ButtonAction.GetAccess);
    }

}
