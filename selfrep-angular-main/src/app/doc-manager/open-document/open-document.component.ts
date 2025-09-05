import { Component, Inject, Injector, OnDestroy, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { NavigationStart, Router } from '@angular/router';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { AccountServiceProxy, AddressInformationServiceProxy, API_BASE_URL, ConfigurationServiceProxy, DocumentDto, DocumentDtoPagedResultDto, DocumentServiceProxy, GeneralInformationServiceProxy, LegalProcessServiceProxy, SubscriptionServiceProxy, UserDto, UserLoginInfoDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppSessionService } from '@shared/session/app-session.service';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import Swal from 'sweetalert2';

class PagedDocumentRequestDto extends PagedRequestDto {
  keyword: string;
  sortField: string;
  userId: number;
  descending: boolean;
  country: string;
  region: string;
  documentCode: string;
}

@Component({
  selector: 'app-open-document',
  templateUrl: './open-document.component.html',
  styleUrls: ['./open-document.component.less']
})
export class OpenDocumentComponent extends PagedListingComponentBase<DocumentDto> implements OnInit, OnDestroy {
  pageSize: number = 55;
  documents: DocumentDto[] = [];
  keyword = '';
  userId: number;
  subscriptions: Subscription[] = [];
  docUrl: string;
  private baseURL: string;

  region: string = '';
  subscriptionType: string = 'Free';
  listEmpty: boolean = true;
  haveAddressInfo: boolean = false;
  isGeneralInfoCompleted: boolean = false;

  openingDoc: boolean[] = [];
  openingPdf: boolean[] = [];
  haveActiveOneTimeSubscription: boolean;

  private navigationSubscription: Subscription;
  private isNavigating = false;

  isBusy: boolean = true;

  //docSubscription: DocSubscriptionDto[] = [];

  constructor(
    injector: Injector,
    private router: Router,
    private _documentService: DocumentServiceProxy,
    private _generalService: GeneralInformationServiceProxy,
    private _addressService: AddressInformationServiceProxy,
    private _subscriptionService: SubscriptionServiceProxy,
    private _configurationService: ConfigurationServiceProxy,
    private readonly _legalProcessService: LegalProcessServiceProxy,
    private _userService: UserServiceProxy,
    //private _docSubscriptionService : DocSubscriptionServiceProxy,  
    private _accountService: AccountServiceProxy, @Inject(API_BASE_URL) baseUrl?: string) {
    super(injector);
    this.baseURL = baseUrl;

    this.navigationSubscription = this.router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        this.isNavigating = true;
      }
    });
  }

  async ngOnInit(): Promise<void> {

    this.haveActiveOneTimeSubscription = await this._subscriptionService
      .haveActiveOneTimeSubscription()
      .toPromise();

    const isFormCompleted = await this._configurationService.getIsFormsCompleted().toPromise();

    let regionSubscription = this._generalService.getByUserId(abp.session.userId).subscribe((response) => {
      this.region = response.provinceOrStateOfResidence;

      this._addressService.getByUserId(abp.session.userId).subscribe(async (_addressInfo) => {
        this.isBusy = false;
        
        if (this.region && _addressInfo.id != undefined) {
          //this.isGeneralInfoCompleted = true;
          this.listEmpty = false;         
          this.refresh();
        }
        this.subscriptions.push(regionSubscription);

        if (this.haveActiveOneTimeSubscription && isFormCompleted) {
          this.isGeneralInfoCompleted = true;
          this.getDataPage(this.pageNumber);
        }
        
        if (!this.listEmpty) {
  
          if (!isFormCompleted) {
            this.isReadyConfirmation();            
          }
        }

      });       
    });   
    
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    if (this.navigationSubscription) {
      this.navigationSubscription.unsubscribe();
    }
  }


  openDocument(document: DocumentDto, format: string) {
    if (format == 'DOC') {
      this.openingDoc[document.id] = true;
    }

    if (format == 'PDF') {
      this.openingPdf[document.id] = true;
    }

    this._documentService
      .searchAndReplace(document.id, abp.session.userId, format)
      .subscribe(response => {
        window.open(response);

        if (format == 'DOC') {
          this.openingDoc[document.id] = false;
        }

        if (format == 'PDF') {
          this.openingPdf[document.id] = false;
        }
      });    
  }

  protected list(request: PagedDocumentRequestDto, pageNumber: number, finishedCallback: Function): void {
    request.keyword = this.keyword;
    request.userId = this.appSession.user.id;
    request.sortField = this.sortField;
    request.descending = this.descending;

    if (this.haveActiveOneTimeSubscription) {
      let subscription4 = this._legalProcessService.getAll("", 0, 4).subscribe(processes => {
        let subscription3 = this._generalService
          .getByUserId(request.userId)
          .subscribe(response => {
            const item = processes.items.find(item => item.id === response.legalProcess);
            const legalProcess = item ? item.name.toLocaleLowerCase().split(' ')[0] : undefined;

            let subscription1 = this._documentService
              .getAll(request.keyword, request.sortField, request.descending, request.country,
                request.documentCode,
                this.region ?? null,
                response.courtProblem,
                response.isMarried ?? undefined,
                legalProcess,
                request.skipCount,
                request.maxResultCount)
              .pipe(
                finalize(() => {
                  finishedCallback();
                })
              )
              .subscribe((result: DocumentDtoPagedResultDto) => {
                this.documents = result.items;
                if (this.documents.length === 0) this.listEmpty = true;                
                this.totalItems = result.items.length;
                // //this.showPaging(result, pageNumber);   
                // console.table(result.items);             
              });
            this.subscriptions.push(subscription1);
            
          });

        this.subscriptions.push(subscription3);
      })
      this.subscriptions.push(subscription4);
    }      

  }

  protected async isReadyConfirmation(): Promise<void> {
    if (!this.isNavigating) {
      this.showDocumentMessage(
        this.l('DocumentGenerationReadyMessage'),
        'Confirmation',
        (result: boolean) => {
          if (result) {
            const subscription1 = this._configurationService.setIsFormsCompleted(true).subscribe(() => {
              abp.notify.success(this.l('FormsConfirmed'));
  
              const subscription2 = this._userService.changeAllowFormEditAfterCompletion(abp.session.userId).subscribe((updatedValue: boolean) => {
                abp.notify.info('Form editing has been disabled again');
  
                if (this.appSession.user) {
                  this.appSession.user.allowFormEditAfterCompletion = updatedValue;
                }
  
                this.ngOnInit();
              });
  
              this.subscriptions.push(subscription2);
            });
  
            this.subscriptions.push(subscription1);
          }
        },
        true,
        {
          confirmButtonText: 'Confirm',
          cancelButtonText: 'Cancel'
        }
      );
    }
  }
  

  protected delete(entity: DocumentDto): void {
    throw new Error('Method not implemented.');
  }

  showDocumentMessage (message, titleOrCallback, callback, isHtml, options) {
    var title = undefined;

    if (typeof titleOrCallback === "function") {
      callback = titleOrCallback;
    } else if (titleOrCallback) {
      title = titleOrCallback;
    }

    options = options || {};
    options.title = title ? title : abp.localization.abpWeb("AreYouSure");
    options.icon = "warning";
    options.confirmButtonText = options.confirmButtonText || abp.localization.abpWeb("Yes");
    options.cancelButtonText = options.cancelButtonText || abp.localization.abpWeb("Cancel");
    options.showCancelButton = true;

    if (isHtml) {
      options.html = message;
    } else {
      options.text = message;
    }

    return Swal.fire(options).then(function (result) {
      callback && callback(result.value);
    });
  };
}
