import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { BusinessDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-business-detail',
  templateUrl: './item-business-detail.component.html',
  styleUrls: ['./item-business-detail.component.less']
})
export class ItemBusinessDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: BusinessDetailsDto;
  @Output() action = new EventEmitter<ItemBusinessDetailAction>()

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

export interface ItemBusinessDetailAction {
  actionType: ActionType;
  data: BusinessDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
