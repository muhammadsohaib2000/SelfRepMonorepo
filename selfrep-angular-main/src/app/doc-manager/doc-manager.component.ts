import { Component, Inject, Injector, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AccountServiceProxy, API_BASE_URL, DocumentDto, DocumentDtoPagedResultDto, DocumentServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { AddDocumentComponent } from './add-document/add-document.component';
import { EditDocumentComponent } from './edit-document/edit-document.component';
import { AppConsts, ProvinceOrState } from '@shared/AppConsts';

class PagedDocumentRequestDto extends PagedRequestDto {
  keyword: string;  
  sortField: string;
  userId: number;
  descending: boolean;
  country: string | undefined;
  region: string | undefined;
  documentCode: string;
}

@Component({  
  templateUrl: './doc-manager.component.html',
  styleUrls: ['./doc-manager.component.less']
})
export class DocManagerComponent extends PagedListingComponentBase<DocumentDto> implements OnDestroy  {
  documents: DocumentDto[] = [];
  keyword = '';
  userId: number;
  subscriptions: Subscription[] = [];
  docUrl : string;
  private baseURL: string;
  country: string = undefined;
  region: string = undefined;
  supportedCountries = AppConsts.supportedCountries;
  allRegions: ProvinceOrState[] = [];
  documentCode: string = '';

  constructor(
    injector: Injector,
    private _documentService: DocumentServiceProxy,
    private _dialog: MatDialog,
    private _accountService: AccountServiceProxy, @Inject(API_BASE_URL) baseUrl?: string)
    { 
      super(injector);
      this.baseURL = baseUrl;
      this.pageSize = this.maxResultCount;
    }

  ngOnInit(): void {
    this.refresh();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  addDocument(): void {  
    this.showCreateOrEditDocumentDialog();
  }

  editDocument(document: DocumentDto): void { 
    this.showCreateOrEditDocumentDialog(document.id);     
  }

  openDocument(document: DocumentDto)
  {    
    window.open(this.baseURL+'/api/services/app/Document/GetFile?Id='+document.id);    
  }

  protected list(request: PagedDocumentRequestDto, pageNumber: number, finishedCallback: Function): void {
    request.keyword = this.keyword;
    request.userId = this.appSession.user.id;
    request.sortField = this.sortField;
    request.descending = this.descending;
    request.country = this.country;
    request.region = this.region;
    request.documentCode = this.documentCode;
    

    let subscription1 = this._documentService
            .getAll(
              request.keyword, 
              request.sortField, 
              request.descending, 
              request.country,
              request.documentCode,
              request.region,
              undefined,
              undefined,
              undefined,
              request.skipCount, 
              request.maxResultCount,
            )
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: DocumentDtoPagedResultDto) => {
                this.documents = result.items;
                this.totalItems = result.totalCount;                
                this.showPaging(result, pageNumber);
            });
        this.subscriptions.push(subscription1);
  }

  protected delete(entity: DocumentDto): void {
    abp.message.confirm(
      this.l('DocumentDeleteWarningMessage', entity.name),
      ' ',
      (result: boolean) => {
          if (result) {
              let subscription2 = this._documentService.delete(entity.id).subscribe(() => {
                  abp.notify.success(this.l('SuccessfullyDeleted'));
                  this.refresh();
              });
              this.subscriptions.push(subscription2);
          }
      }
    );
  }

  clearFilters(): void {
    this.keyword = '';
    this.pageNumber = 1;
    this.country = undefined;
    this.region = undefined;
    this.documentCode = '';
    this.allRegions = [];
    this.getDataPage(this.pageNumber);
}
  private showCreateOrEditDocumentDialog(id?: number): void {
    let createOrEditDocumentDialog;
    
    let dialogConfig = {
        panelClass: 'container',
        maxWidth: window.innerWidth < 768 ? '99vw' : '65vw',
        minHeight: '30vh',
        maxHeight: '80vh',
        position: {
            top: '15vh'
        },
        data: id,
        disableClose: true,
        hasBackdrop: true          
    };
    if (id === undefined || id <= 0) {
        createOrEditDocumentDialog = this._dialog.open(AddDocumentComponent, dialogConfig);
    } else {
        createOrEditDocumentDialog = this._dialog.open(EditDocumentComponent, dialogConfig);
    }
    let subscription4 = createOrEditDocumentDialog.afterClosed().subscribe(result => {
        if (result) {
            this.refresh();
        }
    });
    this.subscriptions.push(subscription4);
  }

  updateRegions(){
    const provinces = {
      CA: AppConsts.canadaProvinces,
      US: AppConsts.unitedStatesProvinces
    }
    
    this.allRegions = provinces[this.country];
    this.region = undefined;
  }
}
