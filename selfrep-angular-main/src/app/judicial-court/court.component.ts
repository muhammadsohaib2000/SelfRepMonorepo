import { Component, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { ActivatedRoute, Router } from '@angular/router';
import { FormatHelper } from '@shared/helpers/FormatHelper';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { CourtsDto, CourtsDtoPagedResultDto, CourtsServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
import { AppConsts } from '@shared/AppConsts';
class PagedCourtRequestDto extends PagedRequestDto {
    keyword: string;
    sortField: string;
    descending: boolean;
}

@Component({
    templateUrl: './court.component.html',
    styleUrls: ['./court.component.scss']
})
export class CourtComponent extends PagedListingComponentBase<CourtsDto> implements OnInit, OnDestroy {
    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild(MatSort) matSort: MatSort;
    entityColumns = [
        { property: 'name', displayName: this.l('ManagementJudicialCourtsName'), export: true, style: 'left-column'},
        { property: 'country', displayName: this.l('ManagementJudicialCourtsCountry'), export: true, style: 'left-column'},
        { property: 'state', displayName: this.l('ManagementJudicialCourtsState'), export: true, style: 'left-column'},
        { property: 'address', displayName: this.l('ManagementJudicialCourtsAddress'), export: true, style: 'left-column'},        
        { property: 'phone', displayName: this.l('Phone'), export: true, style: 'left-column'},        
        { property: 'fax', displayName: this.l('Fax'), export: true, style: 'left-column'},
        { property: 'email', displayName: this.l('Email'), export: true, style: 'left-column'},
    ]

    //displayedColumns: string[] = this.entityColumns.map(e => e.property).concat('actions');

    displayedColumns: string[] = this.entityColumns
        .map((e) => e.property)
        .filter((o, i) => o != 'fax' && o != 'phone' && o != 'email').concat('Actions');

    title = this.l('ManagementJudicialCourts');
    dataSource: CourtsDto[] = [];
    keyword = '';
    isActive: boolean | null;
    subscriptions: Subscription[] = [];
    constructor(
        injector: Injector,
        private _router: Router,
        private _modelService: CourtsServiceProxy,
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
        request: PagedCourtRequestDto,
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
            .subscribe((result: CourtsDtoPagedResultDto) => {
                this.totalItems = result.totalCount;
                this.dataSource = result.items;
            });
        this.subscriptions.push(subscription3);
    }
    create(): void {
        let route = 'app/judicial/court-detail'
        this._router.navigate([route]);
    }
    edit(entity: CourtsDto): void {
        let route =  'app/judicial/court-detail'
        this._router.navigate([route, { id: entity.id }]);
    }
    protected delete(model: CourtsDto): void {
        abp.message.confirm(
            this.l('ManagementJudicialCourtsDeleteWarningMessage', model.name), ' ',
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

    truncate(text: string, maxLength: number): string {
        if (text.length > maxLength) {
            text = text.slice(0, maxLength) + '...';
        }
        return text;
    }

    showCountryName (code: string) {
        const country = AppConsts.supportedCountries.find(c => c.code == code);
        if (country != null && country != undefined) {
            return country.name
        } else {
            return '';
        }
    }

    showStateName (/*country: string, */code: string) {
        /*let countryProvinces = [];
        switch (country) {
            case 'CA': {
                countryProvinces = AppConsts.canadaProvinces;
                break;
            }
            case 'US': {
                countryProvinces = AppConsts.unitedStatesProvinces;
                break;
            }
        }*/
        let state = AppConsts.canadaProvinces.find(c => c.code == code);

        if (state == null || state == undefined) {
            state = AppConsts.unitedStatesProvinces.find(c => c.code == code);
        }

        if (state != null && state != undefined) {
            return state.name
        } else {
            return '';
        }
    }
}
