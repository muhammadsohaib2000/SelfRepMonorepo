import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { Last3IncomesAddModel } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-last-income',
  templateUrl: './item-last-income.component.html',
  styleUrls: ['./item-last-income.component.less']
})
export class ItemLastIncomeComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: Last3IncomesAddModel;
  @Output() action = new EventEmitter<ItemLast3IncomesAction>()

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

export interface ItemLast3IncomesAction {
  actionType: ActionType;
  data: Last3IncomesAddModel;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
