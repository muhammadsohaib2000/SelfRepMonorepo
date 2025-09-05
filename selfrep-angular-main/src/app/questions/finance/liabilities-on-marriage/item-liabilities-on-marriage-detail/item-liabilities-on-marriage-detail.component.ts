import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { LiabilityOnMarriageDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-liabilities-on-marriage-detail',
  templateUrl: './item-liabilities-on-marriage-detail.component.html',
  styleUrls: ['./item-liabilities-on-marriage-detail.component.less']
})
export class ItemLiabilitiesOnMarriageDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: LiabilityOnMarriageDetailsDto;
  @Output() action = new EventEmitter<ItemLiabilitiesOnMarriageDetailAction>()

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

export interface ItemLiabilitiesOnMarriageDetailAction {
  actionType: ActionType;
  data: LiabilityOnMarriageDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
