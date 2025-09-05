import { Component, Injector, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AccountServiceProxy, TodoTaskDto, TodoTaskDtoPagedResultDto, TodoTaskServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PagedListingComponentBase, PagedRequestDto } from 'shared/paged-listing-component-base';
import { CreateTaskDialogComponent } from './create-task/create-task-dialog.component';
import { EditTaskDialogComponent } from './edit-task/edit-task-dialog.component';
class PagedTasksRequestDto extends PagedRequestDto {
    keyword: string;
    isCompleted: boolean | null;
    userId: number;
    sortField: string;
    descending: boolean;
}
@Component({
    templateUrl: './todo.component.html',
    styleUrls: ['./todo.component.less']
})
export class TodoComponent extends PagedListingComponentBase<TodoTaskDto> implements OnDestroy {
    tasks: TodoTaskDto[] = [];
    keyword = '';
    isCompleted: boolean | null;
    userId: number;
    subscriptions: Subscription[] = [];
    constructor(
        injector: Injector,
        private _todoService: TodoTaskServiceProxy,
        private _dialog: MatDialog,
        private _accountService: AccountServiceProxy
    ) {
        super(injector);
        // Check licence for To-doList
        //const input = new GetActiveLicencingComponentDto();
        //input.componentCode = 'PTA';
        // this._accountService.hasActiveLicence (input).pipe(
        //     finalize(() => {
        //     })
        //   ).subscribe((result: HasActiveLicenceOutput) => {
        //     if (!result.isLicenceActive) {
        //         location.href = AppConsts.appBaseUrl;
        //     }
        // });
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    createTask(): void {
        this.showCreateOrEditTaskDialog();
    }
    editTask(task: TodoTaskDto): void {
        this.showCreateOrEditTaskDialog(task.id);
    }
    protected list(
        request: PagedTasksRequestDto,
        pageNumber: number,
        finishedCallback: Function
    ): void {
        request.keyword = this.keyword;
        request.isCompleted = this.isCompleted;
        request.userId = this.appSession.user.id;
        request.sortField = this.sortField;
        request.descending = this.descending;
        let subscription1 = this._todoService
            .getAll(request.keyword, request.isCompleted, request.userId, request.sortField,
                request.descending, request.skipCount, request.maxResultCount)
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: TodoTaskDtoPagedResultDto) => {
                this.tasks = result.items;
                this.showPaging(result, pageNumber);
            });
        this.subscriptions.push(subscription1);
    }
    protected delete(task: TodoTaskDto): void {
        abp.message.confirm(
            this.l('TaskDeleteWarningMessage', task.name),
            ' ',
            (result: boolean) => {
                if (result) {
                    let subscription2 = this._todoService.delete(task.id).subscribe(() => {
                        abp.notify.success(this.l('SuccessfullyDeleted'));
                        this.refresh();
                    });
                    this.subscriptions.push(subscription2);
                }
            }
        );
    }
    protected markTaskAsComplete(task: TodoTaskDto): void {
        abp.message.confirm(
            this.l('MarkTaskAsCompleteWarningMessage', task.name),
            ' ',
            (result: boolean) => {
                if (result) {
                    let subscription3 = this._todoService.markAsCompleted(task.id).subscribe(() => {
                        abp.notify.success(this.l('SavedSuccessfully'));
                        this.refresh();
                    });
                    this.subscriptions.push(subscription3);
                }
            }
        );
    }
    protected getpriority(priority: number): string {
        if (priority === 0) {
            return 'High';
        }
        if (priority === 1) {
            return 'Medium';
        }
        return 'Low';
    }
    private showCreateOrEditTaskDialog(id?: number): void {
        let createOrEditTaskDialog;
        // IMPORTANT: require css limit content height,
        // .custom-mat-dialog-content { max-height: 55vh; }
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
            createOrEditTaskDialog = this._dialog.open(CreateTaskDialogComponent, dialogConfig);
        } else {
            createOrEditTaskDialog = this._dialog.open(EditTaskDialogComponent, dialogConfig);
        }
        let subscription4 = createOrEditTaskDialog.afterClosed().subscribe(result => {
            if (result) {
                this.refresh();
            }
        });
        this.subscriptions.push(subscription4);
    }
}
