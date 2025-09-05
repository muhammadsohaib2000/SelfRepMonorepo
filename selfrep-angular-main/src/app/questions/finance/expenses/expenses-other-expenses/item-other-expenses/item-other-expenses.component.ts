import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { OtherExpensesDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-other-expenses',
  templateUrl: './item-other-expenses.component.html',
  styleUrls: ['./item-other-expenses.component.less']
})
export class ItemOtherExpensesComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() data!: OtherExpensesDto;
  @Output() action = new EventEmitter<ItemOtherExpensesAction>()
  @Input() selected: boolean = false;

  constructor() { }

  ngOnInit(): void {
  }

  doSelect() {
    this.action.emit({actionType: ActionType.select, data: this.data});
  }

  doDelete() {
    this.action.emit({actionType: ActionType.delete, data: this.data});
  }
  
}
  export interface ItemOtherExpensesAction {
    actionType: ActionType;
    data: OtherExpensesDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }

