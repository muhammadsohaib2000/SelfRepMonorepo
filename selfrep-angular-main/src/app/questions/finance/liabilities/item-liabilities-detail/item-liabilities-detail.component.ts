import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { LiabilityDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-liabilities-detail',
  templateUrl: './item-liabilities-detail.component.html',
  styleUrls: ['./item-liabilities-detail.component.less']
})
export class ItemLiabilitiesDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: LiabilityDetailsDto;
  @Output() action = new EventEmitter<ItemLiabilitiesDetailAction>()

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

export interface ItemLiabilitiesDetailAction {
  actionType: ActionType;
  data: LiabilityDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
