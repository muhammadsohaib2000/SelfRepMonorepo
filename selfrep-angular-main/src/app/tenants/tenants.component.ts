import { Component, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { Router, ActivatedRoute } from '@angular/router';
import { FormatHelper } from '@shared/helpers/FormatHelper';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { TenantDto, TenantDtoPagedResultDto, TenantServiceProxy, UserDto } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
class PagedTenantsRequestDto extends PagedRequestDto {
    keyword: string;
    isActive: boolean | null;
}
@Component({
    templateUrl: './tenants.component.html',
    styleUrls: ['./tenants.component.scss']
})
export class TenantsComponent extends PagedListingComponentBase<TenantDto> implements OnInit, OnDestroy {
    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild(MatSort) matSort: MatSort;
    entityColumns = [
        { property: 'tenancyName', displayName: this.l('TenancyName'), export: true, style: 'left-column' },
        { property: 'name', displayName: this.l('Name'), export: true, style: 'left-column' },
        { property: 'isActive', displayName: this.l('IsActive'), export: true}
    ];
    displayedColumns: string[] = this.entityColumns.map(e => e.property).concat('actions');
    exportHiddenColumns: number[] = [this.displayedColumns.findIndex(x => x == 'actions')];
    exportColumnWidths: number[] = [];
    busy: boolean;
    title = this.l('Tenants');
    dataSource: TenantDto[] = [];
    keyword = '';
    isActive: boolean | null;
    subscriptions: Subscription[] = [];
    tenants: TenantDto[] = [];
    advancedFiltersVisible = false;
    constructor(
        injector: Injector,
        private _router: Router,
        private _modelService: TenantServiceProxy,
        private _dialog: MatDialog,
        private _activatedRoute: ActivatedRoute
    ) {
        super(injector);
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    ngOnInit() {
        this.entityColumns.forEach((element, index) => {
            if (!element.export) {
                this.exportHiddenColumns.push(index)
            } else {
                this.exportColumnWidths.push(element.displayName.length + 5);
            }
        });
        let subscription1 = this._activatedRoute.queryParams.subscribe(params => {
            this.keyword = params.keyword;
            this.getDataPage(this.pageNumber);
        });
        this.subscriptions.push(subscription1);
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
                this.pageNumber = 1
            }
            this.getDataPage(this.pageNumber);
        }
    }
    clearFilters(): void {
        this.keyword = '';
        this.isActive = undefined;
        this.pageNumber = 1;
        this.getDataPage(this.pageNumber);
    }
    protected list(
        request: PagedTenantsRequestDto,
        pageNumber: number,
        finishedCallback: Function
    ): void {
        request.keyword = this.keyword;
        request.isActive = this.isActive;
        let subscription3 = this._modelService
            .getAll(request.keyword, request.isActive, request.skipCount, request.maxResultCount)
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: TenantDtoPagedResultDto) => {
                this.totalItems = result.totalCount;
                this.dataSource = result.items;
            });
        this.subscriptions.push(subscription3);
    }
    create(): void {
        let route = 'app/tenants/tenants-detail'
        this._router.navigate([route]);
    }
    edit(entity: TenantDto): void {
        let route = 'app/tenants/tenants-detail'
        this._router.navigate([route, { id: entity.id }]);
    }
    protected delete(model: TenantDto): void {
        abp.message.confirm(
            this.l('TenantDeleteWarningMessage', model.name), ' ',
            (result: boolean) => {
                if (result) {
                    let subscription4 = this._modelService.delete(model.id).subscribe(() => {
                        abp.notify.success(this.l('SuccessfullyDeleted'));
                        this.refresh();
                    });
                    this.subscriptions.push(subscription4);
                }
            }
        );
    }
}
