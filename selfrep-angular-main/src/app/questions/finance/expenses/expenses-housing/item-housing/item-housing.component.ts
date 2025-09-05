import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { HousingDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-housing',
  templateUrl: './item-housing.component.html',
  styleUrls: ['./item-housing.component.less']
})
export class ItemHousingComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() data!: HousingDto;
  @Output() action = new EventEmitter<ItemHousingAction>()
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
  export interface ItemHousingAction {
    actionType: ActionType;
    data: HousingDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }

