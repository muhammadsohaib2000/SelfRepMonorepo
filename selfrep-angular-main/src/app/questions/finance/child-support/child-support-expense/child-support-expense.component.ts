import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { ChildrenInformationDto, ChildrenInformationServiceProxy } from '@shared/service-proxies/service-proxies';
import { ChildResponsibleDetailsDto } from '../child-support.component';

@Component({
  selector: 'app-item-child-expense',
  templateUrl: './child-support-expense.component.html',
  styleUrls: ['./child-support-expense.component.less']
})
export class ItemChildExpenseComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: ChildResponsibleDetailsDto;
  @Output() action = new EventEmitter<ItemChildExpenseAction>();

  child: ChildrenInformationDto;

  constructor(private readonly _childrenService: ChildrenInformationServiceProxy) {}

  async ngOnInit() {
    this.child = await this._childrenService.getById(this.data.childrenId).toPromise();
  }

  doSelect() {
      this.action.emit({actionType: ActionType.select, data: this.data});
  }

  doDelete() {
      this.action.emit({actionType: ActionType.delete, data: this.data});
  }
}

export interface ItemChildExpenseAction {
  actionType: ActionType;
  data: ChildResponsibleDetailsDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
