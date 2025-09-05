import { SelectionModel } from '@angular/cdk/collections';
import { AfterViewInit, Component, Injector, OnDestroy, Renderer2, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { ExportData, ExportHelper } from '@shared/helpers/ExportHelper';
import { FormatHelper } from '@shared/helpers/FormatHelper';
import { SubscriptionServiceProxy, SubscriptionDtoPagedResultDto, SubscriptionDto } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PagedListingComponentBase, PagedRequestDto } from 'shared/paged-listing-component-base';
import * as XLSX from 'xlsx';
class PagedAllSubscriptionResultRequestDto extends PagedRequestDto {
    keyword: string;
    sortField: string;
    descending: boolean;
    maxResultCount: number;
}
@Component({
  selector: 'app-payment-subscription-logs',
  templateUrl: './payment-subscription-logs.component.html',
  styleUrls: ['./payment-subscription-logs.component.less']
})
export class PaymentSubscriptionLogsComponent extends PagedListingComponentBase<SubscriptionDto> implements OnDestroy {
    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild(MatSort) matSort: MatSort;
    // table
    entityColumns = [
        { property: 'beginDateDisplay', displayName: this.l('PaymentSubscriptionBeginDate'), export: true, style: 'left-column' },
        { property: 'endDateDisplay', displayName: this.l('PaymentSubscriptionEndDate'), export: true, style: 'left-column' },
        { property: 'type', displayName: this.l('PaymentSubscriptionType'), export: true, style: 'left-column' },
        { property: 'receiptEmail', displayName: this.l('PaymentSubscriptionReceiptEmail'), export: true, style: 'left-column' },
        { property: 'amountDisplay', displayName: this.l('PaymentSubscriptionAmount'), export: true, style: 'left-column'},
        { property: 'amountPaidDisplay', displayName: this.l('PaymentSubscriptionPaid'), export: true, style: 'left-column'},
    ];
    displayedColumns: string[] = [
        ...this.entityColumns.map((e) => e.property),
    ];
    exportHiddenColumns: number[] = [
        this.displayedColumns.findIndex((x) => x == 'actions'),
    ];
    exportColumnWidths: number[] = [];
    // members
    title = this.l('PaymentSubscriptionList');
    keyword = '';
    isActive: boolean | null;
    dataSource: SubscriptionDto[] = [];
    selectionHasAdmin: boolean = true;
    subscriptions: Subscription[] = [];

    private scriptElement: HTMLScriptElement;
    private inlineScript: HTMLScriptElement;

    // constructor & hooks
    constructor(injector: Injector,
        private _modelService: SubscriptionServiceProxy,
        private _router: Router,
        private renderer: Renderer2
    ) {
        super(injector);
        
        this.checkReferrer();
    }  

    setGoogleTag() {
        this.scriptElement = this.renderer.createElement('script');
        this.scriptElement.type = 'text/javascript';
        this.scriptElement.async = true;
        this.scriptElement.src = 'https://www.googletagmanager.com/gtag/js?id=AW-16756117960';
        this.renderer.appendChild(document.head, this.scriptElement);
    
        const inlineScript = this.renderer.createElement('script');
        this.inlineScript.type = 'text/javascript';
        this.inlineScript.text = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'AW-16756117960');
        gtag('event', 'conversion', {'send_to': 'AW-16756117960/pGDsCJ2FsO0ZEMij-LU-'});
        `;
        this.renderer.appendChild(document.head, inlineScript);
      }

      checkReferrer(): void {
        const referrer = document.referrer;
        const currentDomain = window.location.hostname;

        console.log("REFEER  "+document.referrer);
        console.log("CURRENT  "+ window.location.hostname);
    
        if (!referrer) {
          console.log('This page was opened directly or referrer is unavailable.');
        } else if (referrer.includes(currentDomain)) {
          console.log('This page was opened from an internal link.');
        } else {
          this.setGoogleTag();
        }
      }    

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) =>
            subscription.unsubscribe()
        );

        if (this.scriptElement) {
            this.renderer.removeChild(document.head, this.scriptElement);
          }
          if (this.inlineScript) {
            this.renderer.removeChild(document.head, this.inlineScript);
          }
    }

    // import & export
    exportExcel() {
        this.prepareDataExport(this.title)
            .then((data) => {
                const workBook: XLSX.WorkBook = XLSX.utils.book_new();
                return ExportHelper.createFile(workBook, data);
            })
            .then(() => {
                abp.notify.success(this.l('ExportSuccessfully'));
            });
    }
    prepareDataExport(entity) {
        return new Promise((resolve, reject) => {
            let ed: ExportData = new ExportData();
            let exportColumnsWidth = [];
            let exportColumns = [];
            let exportHeaders = {};
            exportColumnsWidth.push({ width: 5 });
            this.entityColumns.forEach((element) => {
                if (element.export) {
                    exportColumns.push(element.property);
                    exportHeaders[element.property] = element.displayName;
                    exportColumnsWidth.push({
                        width: element.displayName.length + 5,
                    });
                }
            });
            let subscription6 = this._modelService
                .getAllSubscription('', undefined, undefined, 0, this.maxResultCount)
                .pipe(finalize(() => { }))
                .subscribe((result) => {
                    let exportDataSource = [];
                    result.items.forEach((element) => {
                        let o = _.pick(element, exportColumns);
                        exportDataSource.push(o);
                    });
                    ed.exportDataSource = exportDataSource;
                    ed.exportHeaders = exportHeaders;
                    ed.exportColumnsWidth = exportColumnsWidth;
                    ed.entity = entity;
                    resolve(ed);
                });
            this.subscriptions.push(subscription6);
        });
    }
    // list, paging, filter
    clearFilters(): void {
        this.keyword = '';
        this.pageNumber = 1;
        this.paginator.pageIndex = 0;
        this.getDataPage(this.pageNumber);
    }
    sortEvent($event: Sort): void {
        if ($event) {
            // note: dotnet backend field names are first char upper case.
            this.sortField = FormatHelper.firstCharToUpperCase($event.active);
            this.sortDirection = $event.direction;
            this.getDataPage(this.pageNumber);
        }
    }
    pageEvent($event: PageEvent): void {
        if ($event) {
            this.pageNumber = $event.pageIndex + 1;
            if (this.pageSize !== $event.pageSize) {
                this.pageSize = $event.pageSize;
                this.pageNumber = 1;
            }
            this.getDataPage(this.pageNumber);
        }
    }
    loadList(): void {
        if (this.dataSource.length == 0) {
            this.refresh();
        }
    }
    protected list(
        request: PagedAllSubscriptionResultRequestDto,
        pageNumber: number,
        finishedCallback: Function): void {
        request.keyword = this.keyword;
        request.sortField = this.sortField;
        request.descending = this.descending;
        let subscription3 = this._modelService
            .getAllSubscription(
                request.keyword,
                request.sortField,
                request.descending,
                request.skipCount,
                request.maxResultCount
            )
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: SubscriptionDtoPagedResultDto) => {
                this.totalItems = result.totalCount;
                this.fillDataSource(result.items);
            });
        this.subscriptions.push(subscription3);
    }

    fillDataSource(items: SubscriptionDto[]): void {
        console.table(items);
      this.dataSource = [];
      items.map((item) => {
          item['beginDateDisplay'] = item.beginDate.format('MMMM D, YYYY');
          item['endDateDisplay'] = item.endDate ? item.endDate?.format('MMMM D, YYYY') : 'Forever';
          item['amountDisplay'] = '$' + item.amount.toFixed(2);
          item['amountPaidDisplay'] = '$' + item.amountSubtotal.toFixed(2);
          this.dataSource.push(item);
      });
    }

    protected delete(model: SubscriptionDto): void {
    }
}
