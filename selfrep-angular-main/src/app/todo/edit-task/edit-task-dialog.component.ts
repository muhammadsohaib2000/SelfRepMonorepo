import { Component, Inject, Injector, OnDestroy, OnInit, Optional } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import * as dayjs from '@node_modules/dayjs';
import { AppComponentBase } from '@shared/app-component-base';
import { TodoTaskDto, TodoTaskServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    templateUrl: './edit-task-dialog.component.html',
    styleUrls: ['./edit-task-dialog.component.less'],
})
export class EditTaskDialogComponent extends AppComponentBase
    implements OnInit, OnDestroy {
    saving = false;
    task: TodoTaskDto = new TodoTaskDto();
    subscriptions: Subscription[] = [];
    dueDate: Date;
    constructor(
        injector: Injector,
        public _taskService: TodoTaskServiceProxy,
        private _dialogRef: MatDialogRef<EditTaskDialogComponent>,
        @Optional() @Inject(MAT_DIALOG_DATA) private _id: number
    ) {
        super(injector);
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    ngOnInit(): void {
        let subscription1 = this._taskService.get(this._id).subscribe(result => {
            this.task = result;
            this.task.dueDate = result.dueDate;
            this.dueDate = this.getDate(result.dueDate);
        });
        this.subscriptions.push(subscription1);
    }
    save(): void {
        this.task.dueDate = this.getDayjs(this.dueDate);
        this.saving = true;
        let subscription2 = this._taskService
            .update(this.task)
            .pipe(
                finalize(() => {
                    this.saving = false;
                })
            )
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close(true);
            });
        this.subscriptions.push(subscription2);
    }
    close(result: any): void {
        this._dialogRef.close(result);
    }
    getDate(date: dayjs.Dayjs): Date {
        return date.toDate();
    }
    getDayjs(date: Date): dayjs.Dayjs {
        return dayjs(date);
    }
}
