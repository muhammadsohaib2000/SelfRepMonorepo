import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { HouseholdDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-household',
  templateUrl: './item-household.component.html',
  styleUrls: ['./item-household.component.less']
})
export class ItemHouseholdComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() data!: HouseholdDto;
  @Output() action = new EventEmitter<ItemHouseholdAction>()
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
  export interface ItemHouseholdAction {
    actionType: ActionType;
    data: HouseholdDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }
