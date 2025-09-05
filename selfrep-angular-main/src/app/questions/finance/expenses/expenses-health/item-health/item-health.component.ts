import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { HealthDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-health',
  templateUrl: './item-health.component.html',
  styleUrls: ['./item-health.component.less']
})
export class ItemHealthComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() data!: HealthDto;
  @Output() action = new EventEmitter<ItemHealthAction>()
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
  export interface ItemHealthAction {
    actionType: ActionType;
    data: HealthDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }