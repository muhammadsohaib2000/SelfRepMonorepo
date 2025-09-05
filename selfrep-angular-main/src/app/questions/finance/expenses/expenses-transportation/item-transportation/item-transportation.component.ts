import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { TransportationDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-transportation',
  templateUrl: './item-transportation.component.html',
  styleUrls: ['./item-transportation.component.less']
})
export class ItemTransportationComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() data!: TransportationDto;
  @Output() action = new EventEmitter<ItemTransportationAction>()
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
  export interface ItemTransportationAction {
    actionType: ActionType;
    data: TransportationDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }

