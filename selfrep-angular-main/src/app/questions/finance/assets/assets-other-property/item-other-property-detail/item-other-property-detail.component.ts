import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { OtherPropertyDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-other-property-detail',
  templateUrl: './item-other-property-detail.component.html',
  styleUrls: ['./item-other-property-detail.component.less']
})
export class ItemOtherPropertyDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: OtherPropertyDetailsDto;
  @Output() action = new EventEmitter<ItemOtherPropertyDetailAction>()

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

export interface ItemOtherPropertyDetailAction {
  actionType: ActionType;
  data: OtherPropertyDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
