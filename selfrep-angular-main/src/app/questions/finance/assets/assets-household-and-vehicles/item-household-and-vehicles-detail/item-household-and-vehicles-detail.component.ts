import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { HouseholdAndVehiclesDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-household-and-vehicles-detail',
  templateUrl: './item-household-and-vehicles-detail.component.html',
  styleUrls: ['./item-household-and-vehicles-detail.component.less']
})
export class ItemHouseholdAndVehiclesDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: HouseholdAndVehiclesDetailsDto;
  @Output() action = new EventEmitter<ItemHouseholdAndVehiclesDetailAction>()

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

export interface ItemHouseholdAndVehiclesDetailAction {
  actionType: ActionType;
  data: HouseholdAndVehiclesDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
