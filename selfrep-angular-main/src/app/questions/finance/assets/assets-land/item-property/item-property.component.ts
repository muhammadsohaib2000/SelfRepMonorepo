import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { PropertyDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-property',
  templateUrl: './item-property.component.html',
  styleUrls: ['./item-property.component.less']
})
export class ItemPropertyComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: PropertyDto;
  @Output() action = new EventEmitter<ItemPropertyAction>()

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

export interface ItemPropertyAction {
  actionType: ActionType;
  data: PropertyDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
