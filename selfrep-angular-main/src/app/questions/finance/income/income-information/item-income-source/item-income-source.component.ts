import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { IncomeSourceDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-income-source',
  templateUrl: './item-income-source.component.html',
  styleUrls: ['./item-income-source.component.less']
})
export class ItemIncomeSourceComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: IncomeSourceDto;
  @Output() action = new EventEmitter<ItemIncomeSourceAction>()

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

export interface ItemIncomeSourceAction {
  actionType: ActionType;
  data: IncomeSourceDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
