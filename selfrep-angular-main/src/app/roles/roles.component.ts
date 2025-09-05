import { Component, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { ActivatedRoute, Router } from '@angular/router';
import { FormatHelper } from '@shared/helpers/FormatHelper';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { RoleDto, RoleDtoPagedResultDto, RoleServiceProxy, UserDto } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
class PagedRolesRequestDto extends PagedRequestDto {
    keyword: string;
    sortField: string;
    descending: boolean;
}
@Component({
    templateUrl: './roles.component.html',
    styleUrls: ['./roles.component.scss']
})
export class RolesComponent extends PagedListingComponentBase<RoleDto> implements OnInit, OnDestroy {
    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild(MatSort) matSort: MatSort;
    entityColumns = [
        { property: 'name', displayName: this.l('RoleName'), export: true, style: 'left-column'},
        { property: 'displayName', displayName: this.l('DisplayName'), export: true, style: 'left-column'},
    ]
    displayedColumns: string[] = this.entityColumns.map(e => e.property).concat('actions');
    title = this.l('Roles');
    dataSource: RoleDto[] = [];
    keyword = '';
    isActive: boolean | null;
    subscriptions: Subscription[] = [];
    constructor(
        injector: Injector,
        private _router: Router,
        private _modelService: RoleServiceProxy,
        private _dialog: MatDialog,
        private _activatedRoute: ActivatedRoute
    ) {
        super(injector);
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    ngOnInit() {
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
        this.pageNumber = 1;
        this.getDataPage(this.pageNumber);
    }
    protected list(
        request: PagedRolesRequestDto,
        pageNumber: number,
        finishedCallback: Function
    ): void {
        request.keyword = this.keyword;
        request.sortField = this.sortField;
        request.descending = this.descending;
        let subscription3 = this._modelService
            .getAll(request.keyword, request.sortField, request.descending, request.skipCount, request.maxResultCount)
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: RoleDtoPagedResultDto) => {
                this.totalItems = result.totalCount;
                this.dataSource = result.items;
            });
        this.subscriptions.push(subscription3);
    }
    create(): void {
        let route = 'app/roles/roles-detail'
        this._router.navigate([route]);
    }
    edit(entity: RoleDto): void {
        let route =  'app/roles/roles-detail'
        this._router.navigate([route, { id: entity.id }]);
    }
    protected delete(model: RoleDto): void {
        abp.message.confirm(
            this.l('RoleDeleteWarningMessage', model.displayName), ' ',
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
