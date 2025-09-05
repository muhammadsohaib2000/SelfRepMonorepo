import { SelectionModel } from '@angular/cdk/collections';
import { AfterViewInit, Component, Injector, OnDestroy, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { Router } from '@angular/router';
import { ExportData, ExportHelper } from '@shared/helpers/ExportHelper';
import { FormatHelper } from '@shared/helpers/FormatHelper';
import { ConfigurationServiceProxy, TokenAuthServiceProxy, UserDto, UserDtoPagedResultDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PagedListingComponentBase, PagedRequestDto } from 'shared/paged-listing-component-base';
import * as XLSX from 'xlsx';
import { ResetPasswordDialogComponent } from './reset-password/reset-password.component';
class PagedUsersRequestDto extends PagedRequestDto {
    keyword: string;
    isActive: boolean | null;
    sortField: string;
    descending: boolean;
    maxResultCount: number;
}
@Component({
    templateUrl: './users.component.html',
    styleUrls: ['./users.component.scss'],
})
export class UsersComponent extends PagedListingComponentBase<UserDto> implements AfterViewInit, OnDestroy {
    @ViewChild(MatPaginator) paginator: MatPaginator;
    @ViewChild(MatSort) matSort: MatSort;
    // table
    entityColumns = [
        { property: 'userName', displayName: this.l('UserName'), export: true, style: 'left-column' },
        { property: 'name', displayName: this.l('Name'), export: true, style: 'left-column' },
        { property: 'surname', displayName: this.l('Surname'), export: true, style: 'left-column' },
        { property: 'emailAddress', displayName: this.l('EmailAddress'), export: true, style: 'left-column' },
        { property: 'roleNames', displayName: this.l('Roles'), export: true, sortDisabled: true, style: 'left-column'},
        { property: 'isActive', displayName: this.l('Active'), export: true, style: 'center-column' },
        { property: 'allowFormEditAfterCompletion', displayName: this.l('AllowFormEdit'), export: true, style: 'center-column' }

    ];
    displayedColumns: string[] = [
        'select',
        ...this.entityColumns.map((e) => e.property),
        'actions'
    ];
    exportHiddenColumns: number[] = [
        this.displayedColumns.findIndex((x) => x == 'actions'),
    ];
    exportColumnWidths: number[] = [];
    // members
    title = this.l('Users');
    keyword = '';
    isActive: boolean | null;
    dataSource: UserDto[] = [];
    initialSelection: UserDto[] = [];
    allowMultiSelect: boolean = true;
    selection = new SelectionModel<UserDto>(
        this.allowMultiSelect,
        this.initialSelection
    );
    selectionHasAdmin: boolean = true;
    subscriptions: Subscription[] = [];
    formCompletedMap: { [userId: number]: boolean } = {};

    // constructor & hooks
    constructor(injector: Injector,
        private _dialog: MatDialog,
        private _authorizationService: TokenAuthServiceProxy,
        private _modelService: UserServiceProxy,
        private _configurationService: ConfigurationServiceProxy,
        private _userService: UserServiceProxy,
        private _router: Router,
    ) {
        super(injector);
    }

    ngAfterViewInit(): void {
        // NOTE: Hide invite button
        /*const subscription7 = this.selection.changed.subscribe(
            s => {
                let isOneAdminSelected = false;
                const selectedUsers = s.source.selected;
                selectedUsers.map((userSelected) => {
                    userSelected.roleNames.map((role) => {
                        if(role == "SUPER ADMIN" || role == "ADMIN"){
                            isOneAdminSelected = true;                        
                        }
                    });  
                });
                this.selectionHasAdmin = isOneAdminSelected;
            });
        this.subscriptions.push(subscription7);*/
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) =>
            subscription.unsubscribe()
        );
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
    updateExcel(evt) {
        let workBook;
        ExportHelper.getBookFromFile(evt, this.title, true)
            .then((data) => {
                workBook = data;
                return this.prepareDataExport(this.title);
            })
            .then((data) => {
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
            exportColumns.push('id');
            exportHeaders['id'] = 'ID';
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
                .getAll('', undefined, undefined, undefined, 0, this.maxResultCount)
                .pipe(finalize(() => { }))
                .subscribe((result) => {
                    let exportDataSource = [];
                    result.items.forEach((element) => {
                        let o = _.pick(element, exportColumns);
                        /* <Manage specific fields> */
                        let s = element.roleNames.join(' | ');
                        o['roleNames'] = s;
                        /* </Manage specific fields> */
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
        this.isActive = undefined;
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
        request: PagedUsersRequestDto,
        pageNumber: number,
        finishedCallback: Function): void {
        request.keyword = this.keyword;
        request.isActive = this.isActive;
        request.sortField = this.sortField;
        request.descending = this.descending;
        let subscription3 = this._modelService
            .getAll(
                request.keyword,
                request.sortField,
                request.isActive,
                request.descending,
                request.skipCount,
                request.maxResultCount
            )
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: UserDtoPagedResultDto) => {
                this.totalItems = result.totalCount;
                this.dataSource = result.items;
                for (let user of result.items) {
                    this._configurationService.getIsFormsCompletedById(user.id).subscribe(isCompleted => {
                      this.formCompletedMap[user.id] = isCompleted;
                    });
                  }
            });
        this.subscriptions.push(subscription3);
    }
    // create, edit, delete
    create(): void {
        let route = 'app/users/user-detail'
        this._router.navigate([route]);
    }
    edit(entity: UserDto): void {
        let route = 'app/users/user-detail'
        this._router.navigate([route, { id: entity.id }]);
    }
    protected delete(model: UserDto): void {
        if (model.name == "admin"){
            abp.notify.success("Can't delete admin user");
            return;
        }
        abp.message.confirm(
            this.l('UserDeleteWarningMessage', model.fullName),
            ' ',
            (result: boolean) => {
                if (result) {
                    let subscription4 = this._modelService
                        .delete(model.id)
                        .subscribe(() => {
                            abp.notify.success(this.l('SuccessfullyDeleted'));
                            this.refresh();
                        });
                    this.subscriptions.push(subscription4);
                }
            }
        );
    }
    // row selection
    isAllSelected(): boolean {
        const numSelected = this.selection.selected.length;
        const numRows = this.dataSource.length;
        return numSelected == numRows;
    }
    masterToggle(): void {
        this.isAllSelected()
            ? this.selection.clear()
            : this.dataSource.forEach((row) => this.selection.select(row));
    }
    
    changeAllowFormEdit(user: UserDto): void {
        this._configurationService.setIsFormsCompletedByUserId(user.id, false).subscribe(() => {
          this._userService.enableFormEdit(user.id).subscribe(() => {
            abp.notify.success(this.l('Form edition enabled'));
            this.getDataPage(this.pageNumber);
          });
        });
      }
    // actions
    onInvite($event: any): void {
        let message = FormatHelper.stringBuilder(this.l('ConfirmSendInvite'), this.selection.selected.length.toString());
        this.message.confirm(
            message,
            this.l('Confirm'),
            (result: boolean) => {
                if (result) {
                    this.isTableLoading = true;
                    const userIds = this.selection.selected.map(({ id }) => id);
                    let subscription = this._authorizationService
                        .sendEmailInviteToUsers(userIds)
                        .subscribe(() => {
                            this.isTableLoading = false;
                            this.notify.success(this.l('SendingEmails'));
                            this.selection.clear();
                        });
                    this.subscriptions.push(subscription);
                }
            }
        );
    }
    showResetPasswordUserDialog(userId?: number): void {
        this._dialog.open(ResetPasswordDialogComponent, {
            data: userId,
        });
    }
    resetPassword(user: UserDto): void {
        this.showResetPasswordUserDialog(user.id);
    }

      
}
