import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { PersonalExpensesDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-personal-expenses',
  templateUrl: './item-personal-expenses.component.html',
  styleUrls: ['./item-personal-expenses.component.less']
})
export class ItemPersonalExpensesComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() data!: PersonalExpensesDto;
  @Output() action = new EventEmitter<ItemPersonalExpensesAction>()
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
  export interface ItemPersonalExpensesAction {
    actionType: ActionType;
    data: PersonalExpensesDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }
