import { HttpClient } from '@angular/common/http';
import { Component, Inject, Injector, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { AppConsts, ProvinceOrState } from '@shared/AppConsts';
import { API_BASE_URL, CreateDocumentDto, DocumentServiceProxy, DocumentTagsDto, FileParameter } from '@shared/service-proxies/service-proxies';
import * as dayjs from 'dayjs';
import { Observable, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

interface Region {
  value: string;
  viewValue: string;
}

@Component({
  selector: 'app-add-document',
  templateUrl: './add-document.component.html',
  styleUrls: ['./add-document.component.less']
})
export class AddDocumentComponent extends AppComponentBase implements OnInit, OnDestroy {

  saving = false;
  document: CreateDocumentDto = new CreateDocumentDto();
  checkedRolesMap: { [key: string]: boolean } = {};
  defaultRoleCheckedStatus = false;
  subscriptions: Subscription[] = [];  
  released: Date;

  fileSelected: boolean;
  fileValue: string = '';
  fileSelectedValue: string = 'There is no item selected';

  baseURL : string = '';

  docFile : FileParameter = {data:'', fileName: ''};

  countryProvinces: ProvinceOrState[] = [];
  supportedCountries = AppConsts.supportedCountries;

  stringTags = new FormControl([]);
  tags: DocumentTagsDto[] = [];

  constructor(
    injector: Injector, 
    public _documentService: DocumentServiceProxy, 
    private _dialogRef: MatDialogRef<AddDocumentComponent>,
    private http: HttpClient,
    @Inject(API_BASE_URL) baseUrl?: string) 
    {      
      super(injector); 
      this.baseURL = baseUrl; 
      
      this.getAllTags();
    }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  ngOnInit(): void {    
  }

  getDayjs(date: Date): dayjs.Dayjs {
    return dayjs(date);
  }

  save(): void {        
    this.saving = true;    
    this.document.released = this.getDayjs(this.released);
    this.document.tags = this.stringTags.value.join(', ');

    let subscription = this._documentService
        .create(this.document)
        .pipe(
            finalize(() => {
                this.saving = false;
                
            })
        )
        .subscribe((response) => {            
            
            if (this.fileSelected){
               this._documentService.postFile(response.id, this.docFile)
               .subscribe({                  
                error: (err: any) => {
                  this.notify.info(this.l('DocumentErrorUploading'));
                  console.log(err);                    
                }
              });                
                
            }

            this.notify.info(this.l('SavedSuccessfully'));
            this.close(true);
        });       
    this.subscriptions.push(subscription);
  }

  close(result: any): void {
    this._dialogRef.close(result);
  }
      
  selectFile(event: any): void {
      let fileString = event.target.files[0].name;
      
      if (fileString.substring(fileString.length - 4) == 'docx' || fileString.substring(fileString.length - 4) == '.doc')
      {      
        this.docFile.fileName = event.target.files[0].name;
        this.docFile.data = event.target.files[0];
        this.fileSelected = true;
        this.fileSelectedValue = fileString;
      }
      else
      {      
        abp.message.error('Only Documents are allowed!', 'Document type', null);
        this.fileValue = null;
      } 
  } 

  loadProvinces(selection) {
    console.log(selection)
    switch (selection.value) {
        case 'CA': {            
            this.countryProvinces = AppConsts.canadaProvinces;
            break;
        }
        case 'US': {            
            this.countryProvinces = AppConsts.unitedStatesProvinces;
            break;
        }
    }
  }

  getAllTags(){
    const subzero = this._documentService.getAllTags().subscribe((result) => {
      this.tags = result;
    });
    this.subscriptions.push(subzero);
  }
  

}
