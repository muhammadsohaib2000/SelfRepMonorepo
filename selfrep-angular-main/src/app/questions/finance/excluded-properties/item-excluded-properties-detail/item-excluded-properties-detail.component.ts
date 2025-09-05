import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { ExcludedPropertyDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-excluded-properties-detail',
  templateUrl: './item-excluded-properties-detail.component.html',
  styleUrls: ['./item-excluded-properties-detail.component.less']
})
export class ItemExcludedPropertiesDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: ExcludedPropertyDetailsDto;
  @Output() action = new EventEmitter<ItemExcludedPropertyDetailAction>()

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

export interface ItemExcludedPropertyDetailAction {
  actionType: ActionType;
  data: ExcludedPropertyDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
