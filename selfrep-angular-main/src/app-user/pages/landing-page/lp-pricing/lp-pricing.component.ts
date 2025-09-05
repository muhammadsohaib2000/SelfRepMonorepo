import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {ButtonAction} from "../../../../shared/shared.module";

@Component({
  selector: 'app-lp-pricing',
  templateUrl: './lp-pricing.component.html',
  styleUrls: ['./lp-pricing.component.less']
})
export class LpPricingComponent implements OnInit {

    @Output() action = new EventEmitter<ButtonAction>();

    constructor() {
    }

    ngOnInit(): void {
    }

    doGetAccess() {
        this.action.emit(ButtonAction.GetAccess);
    }

}
