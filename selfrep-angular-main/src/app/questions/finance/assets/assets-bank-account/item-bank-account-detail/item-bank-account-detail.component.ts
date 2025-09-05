import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { BankAccountDetailsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-bank-account-detail',
  templateUrl: './item-bank-account-detail.component.html',
  styleUrls: ['./item-bank-account-detail.component.less']
})
export class ItemBankAccountDetailComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: BankAccountDetailsDto;
  @Output() action = new EventEmitter<ItemBankAccountDetailAction>()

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

export interface ItemBankAccountDetailAction {
  actionType: ActionType;
  data: BankAccountDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
