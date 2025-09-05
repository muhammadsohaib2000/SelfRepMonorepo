import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { CreateTodoTaskDto, TodoTaskServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
@Component({
    templateUrl: './create-task-dialog.component.html',
    styleUrls: ['./create-task-dialog.component.less']
})
export class CreateTaskDialogComponent extends AppComponentBase
    implements OnInit, OnDestroy {
    saving = false;
    task: CreateTodoTaskDto = new CreateTodoTaskDto();
    checkedRolesMap: { [key: string]: boolean } = {};
    defaultRoleCheckedStatus = false;
    subscriptions: Subscription[] = [];
    constructor(
        injector: Injector,
        public _todoService: TodoTaskServiceProxy,
        private _dialogRef: MatDialogRef<CreateTaskDialogComponent>
    ) {
        super(injector);
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    ngOnInit(): void {
        this.task.isCompleted = false;
    }
    save(): void {
        this.saving = true;
        let subscription = this._todoService
            .create(this.task)
            .pipe(
                finalize(() => {
                    this.saving = false;
                })
            )
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close(true);
            });
        this.subscriptions.push(subscription);
    }
    close(result: any): void {
        this._dialogRef.close(result);
    }
}
