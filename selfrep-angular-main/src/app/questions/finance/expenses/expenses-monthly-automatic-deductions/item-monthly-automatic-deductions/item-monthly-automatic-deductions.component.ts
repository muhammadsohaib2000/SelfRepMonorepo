import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { MonthlyDeductionsDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-monthly-automatic-deductions',
  templateUrl: './item-monthly-automatic-deductions.component.html',
  styleUrls: ['./item-monthly-automatic-deductions.component.less']
})
export class ItemMonthlyAutomaticDeductionsComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() isFirstTime: boolean = true;
  @Input() selected: boolean = false;
  @Input() data!: MonthlyDeductionsDto;
  @Output() action = new EventEmitter<ItemMonthlyDeductionsAction>()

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
  export interface ItemMonthlyDeductionsAction {
    actionType: ActionType;
    data: MonthlyDeductionsDto;
  }

  export enum ActionType {
    select = 'select',
    delete = 'delete'
  }

