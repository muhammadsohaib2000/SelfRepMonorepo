import { Component, Inject, Injector, OnDestroy, OnInit, Optional } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { API_BASE_URL, DocumentDto, DocumentServiceProxy, DocumentTagsDto, FileParameter } from '@shared/service-proxies/service-proxies';
import * as dayjs from '@node_modules/dayjs';
import * as timezone from '@node_modules/dayjs/plugin/timezone';
import * as utc from '@node_modules/dayjs/plugin/utc';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { AppConsts, ProvinceOrState } from '@shared/AppConsts';
import { FormControl } from '@angular/forms';

interface Region {
  value: string;
  viewValue: string;
}

@Component({
  selector: 'app-edit-document',
  templateUrl: './edit-document.component.html',
  styleUrls: ['./edit-document.component.less']
})
export class EditDocumentComponent extends AppComponentBase implements OnInit, OnDestroy {
 
  saving = false;
  document: DocumentDto = new DocumentDto();
  subscriptions: Subscription[] = [];

  released : string;
  rDate : Date;
  
  fileSelected : boolean = false;
  fileValue : string ='';
  fileSelectedValue: string = 'There is no item selected';
  
  showBrowseButton : boolean = false;
  hideChangeButton : boolean = true;

  baseURL : string = '';

  docFile : FileParameter = {data:'', fileName: ''};

  countryProvinces: ProvinceOrState[] = [];
  supportedCountries = AppConsts.supportedCountries;

  stringTags = new FormControl([]);
  tags: DocumentTagsDto[] = [];

 /* regions: Region[] = [
    {value: 'All', viewValue: 'All Regions'},
    {value: 'Ontario', viewValue: 'Ontario'},
    {value: 'New York', viewValue: 'New York'},
    {value: 'Vancouver', viewValue: 'Vancouver'},
  ];*/

  constructor(
    injector : Injector, 
    public _documentService : DocumentServiceProxy, 
    private _dialogRef : MatDialogRef<EditDocumentComponent>, 
    private http: HttpClient,   
    @Optional() @Inject(MAT_DIALOG_DATA) private _id: number,
    @Inject(API_BASE_URL) baseUrl?: string)    
  {
    super(injector);
    this.baseURL = baseUrl;
    dayjs.extend(utc);
    dayjs.extend(timezone);
    
    this.getAllTags();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  ngOnInit(): void {     

    let subscription1 = this._documentService.get(this._id).subscribe(result => {
      this.document = result;     

      this.document.released = result.released;
      this.rDate = this.getDate(result.released);

      if (result.fileName)
      {
        this.showBrowseButton = false;
        this.hideChangeButton = false;
      }
      else {
        this.showBrowseButton = true;
        this.hideChangeButton = true;
      }
      
      switch (result.country) {
        case 'CA': {            
            this.countryProvinces = AppConsts.canadaProvinces;
            break;
        }
        case 'US': {            
            this.countryProvinces = AppConsts.unitedStatesProvinces;
            break;
        }
    }

      const docTags = result.tags;
      
      if(docTags.length > 0){
        this.stringTags.setValue(docTags.split(', '));
      }
           
    });

    this.subscriptions.push(subscription1);
  }

  getDayjs(date: Date): dayjs.Dayjs {
    return dayjs(date);
  }

  getDate(date: dayjs.Dayjs): Date {   
    return date.toDate();
  }  

  save(): void {    
    this.saving = true;

    this.document.released = this.getDayjs(this.rDate);
    this.document.tags = this.stringTags.value.join(', ');

    let subscription2 = this._documentService
        .update(this.document)
        .pipe(
            finalize(() => {
                this.saving = false;
            })
        )
        .subscribe(() => {
          if (this.fileSelected){          
           
             this._documentService.postFile(this.document.id, this.docFile)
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
    this.subscriptions.push(subscription2);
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

  ShowUploadControl() {
    this.showBrowseButton = true;
    this.hideChangeButton = true;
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
