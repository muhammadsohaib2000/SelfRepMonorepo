import { Component, Injector, Input, OnInit } from '@angular/core';
import { AppComponentBase } from 'shared/app-component-base';
@Component({
    template: ''
})
export abstract class PagedListingComponentBase<TEntityDto> extends AppComponentBase implements OnInit {
    public pageSize = 10;
    public pageNumber = 1;
    public totalPages = 1;
    public totalItems: number = 0;
    public isTableLoading = false;
    public sortField = '';
    public descending = false;
    public maxResultCount: number = 2147483647;
    get sortDirection(): string {
        return this.descending ? 'desc' : 'asc';
    }
    @Input() set sortDirection(value: string) {
        this.descending = value === 'desc' ? true : false;
    }
    constructor(injector: Injector) {
        super(injector);
    }
    ngOnInit(): void {
        this.refresh();
    }
    public refresh(): void {
        this.getDataPage(this.pageNumber);
    }
    sort(event: any) {
        this.sortField = event.sortField;
        this.descending = event.descending;
        this.refresh();
    }
    public showPaging(result: PagedResultDto, pageNumber: number): void {
        this.totalPages = ((result.totalCount - (result.totalCount % this.pageSize)) / this.pageSize) + 1;
        this.totalItems = result.totalCount;
        this.pageNumber = pageNumber;
    }
    public getDataPage(page: number): void {
        const req = new PagedRequestDto();
        req.maxResultCount = this.pageSize;
        req.skipCount = (page - 1) * this.pageSize;

        this.isTableLoading = true;
        this.list(req, page, () => {
            this.isTableLoading = false;
        });
    }
    protected abstract list(request: PagedRequestDto, pageNumber: number, finishedCallback: Function): void;
    protected abstract delete(entity: TEntityDto): void;
}

export class PagedResultDto {
    items: any[];
    totalCount: number;
}

export class EntityDto {
    id: number;
}

export class PagedRequestDto {
    skipCount: number;
    maxResultCount: number;
}
