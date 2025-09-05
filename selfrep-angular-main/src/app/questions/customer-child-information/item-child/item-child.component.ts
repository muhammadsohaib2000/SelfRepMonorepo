import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { ChildrenInformationDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-child',
  templateUrl: './item-child.component.html',
  styleUrls: ['./item-child.component.less']
})
export class ItemChildComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: ChildrenInformationDto;
  @Output() action = new EventEmitter<ItemChildAction>()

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

export interface ItemChildAction {
  actionType: ActionType;
  data: ChildrenInformationDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
