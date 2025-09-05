import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { UtilitiesDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-utilities',
  templateUrl: './item-utilities.component.html',
  styleUrls: ['./item-utilities.component.less']
})
export class ItemUtilitiesComponent implements OnInit {
  
  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() data!: UtilitiesDto;
  @Output() action = new EventEmitter<ItemUtilitiesAction>()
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
  export interface ItemUtilitiesAction {
    actionType: ActionType;
    data: UtilitiesDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }

