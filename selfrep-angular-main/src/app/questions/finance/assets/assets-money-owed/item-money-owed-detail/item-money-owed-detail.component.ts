import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { MoneyOwedDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-money-owed-detail',
  templateUrl: './item-money-owed-detail.component.html',
  styleUrls: ['./item-money-owed-detail.component.less']
})
export class ItemMoneyOwedDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: MoneyOwedDetailsDto;
  @Output() action = new EventEmitter<ItemMoneyOwedDetailAction>()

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

export interface ItemMoneyOwedDetailAction {
  actionType: ActionType;
  data: MoneyOwedDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
