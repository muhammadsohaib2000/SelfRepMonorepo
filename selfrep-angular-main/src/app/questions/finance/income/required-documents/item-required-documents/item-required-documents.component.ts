import { Component, EventEmitter, Injector, Input, OnInit, Output } from '@angular/core';
import { QuestionMode } from '@app/forms/forms.component';
import { UserDocumentDto, UserDocumentServiceProxy } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-item-required-documents',
  templateUrl: './item-required-documents.component.html',
  styleUrls: ['./item-required-documents.component.less']
})
export class ItemRequiredDocumentsComponent implements OnInit {

  @Input() mode: QuestionMode = QuestionMode.edit;
  @Input() selected: boolean = false;
  @Input() isFirstTime: boolean = true;
  @Input() data!: UserDocumentDto;
  @Output() action = new EventEmitter<ItemRequiredDocumentsAction>()

  constructor(injector: Injector, private readonly incomeService: UserDocumentServiceProxy) {  }

  ngOnInit() {
  }

  doSelect() {
      this.action.emit({actionType: ActionType.select, data: this.data});
  }

  openDocument(documentId: number)
    {     
        this.incomeService.openDocument(documentId, abp.session.userId)
        .subscribe(response => {
            window.open(response);       
        });
    }

  doDelete() {
      this.action.emit({actionType: ActionType.delete, data: this.data});
  }
}

export interface ItemRequiredDocumentsAction {
  actionType: ActionType;
  data: UserDocumentDto;
}

export enum ActionType {
  select = 'select',
  delete = 'delete'
}
