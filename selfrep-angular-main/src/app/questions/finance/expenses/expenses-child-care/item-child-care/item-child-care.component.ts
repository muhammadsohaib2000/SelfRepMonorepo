import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { ChildCareDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-child-care',
  templateUrl: './item-child-care.component.html',
  styleUrls: ['./item-child-care.component.less']
})
export class ItemChildCareComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() selected: boolean = false;
  @Input() data!: ChildCareDto;
  @Output() action = new EventEmitter<ItemChildCareAction>()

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
  export interface ItemChildCareAction {
    actionType: ActionType;
    data: ChildCareDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }

