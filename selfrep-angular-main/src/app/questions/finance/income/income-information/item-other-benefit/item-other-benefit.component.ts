import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { OtherBenefitDto } from '@shared/service-proxies/service-proxies';


@Component({
  selector: 'app-item-other-benefit',
  templateUrl: './item-other-benefit.component.html',
  styleUrls: ['./item-other-benefit.component.less']
})
export class ItemOtherBenefitComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: OtherBenefitDto;
  @Output() action = new EventEmitter<ItemOtherBenefitAction>()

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

export interface ItemOtherBenefitAction {
  actionType: ActionType;
  data: OtherBenefitDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
