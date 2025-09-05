import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { DisposedPropertyDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-disposed-property-detail',
  templateUrl: './item-disposed-property-detail.component.html',
  styleUrls: ['./item-disposed-property-detail.component.less']
})
export class ItemDisposedPropertyDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: DisposedPropertyDetailsDto;
  @Output() action = new EventEmitter<ItemDisposedPropertyDetailAction>()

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

export interface ItemDisposedPropertyDetailAction {
  actionType: ActionType;
  data: DisposedPropertyDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
