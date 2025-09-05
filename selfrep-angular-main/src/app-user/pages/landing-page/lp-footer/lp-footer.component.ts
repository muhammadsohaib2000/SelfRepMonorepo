import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {ButtonAction} from "../../../../shared/shared.module";

@Component({
  selector: 'app-lp-footer',
  templateUrl: './lp-footer.component.html',
  styleUrls: ['./lp-footer.component.less']
})
export class LpFooterComponent implements OnInit {

    @Output() action = new EventEmitter<ButtonAction>();

    constructor() {
    }

    ngOnInit(): void {
    }

    doGetAccess() {
        this.action.emit(ButtonAction.GetAccess);
    }

}
