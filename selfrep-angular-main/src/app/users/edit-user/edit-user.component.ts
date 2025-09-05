import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/app-component-base';
import { UserDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'edit-user',
    templateUrl: './edit-user.component.html'
})
export class EditUserComponent extends AppComponentBase implements OnInit, OnDestroy {
    subscriptions: Subscription[] = [];
    user: UserDto = new UserDto();
    activeUserId: number;

    public isLoading: boolean;
    public constructor(
        injector: Injector,
        private userServiceProxy: UserServiceProxy,
    ) {
        super(injector);
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    public ngOnInit() {
        this.isLoading = true;
        this.activeUserId = this.appSession.userId;
        let subscription1 = this.userServiceProxy.get(this.activeUserId).subscribe(result => {
            this.user = result;
        });
        this.subscriptions.push(subscription1);
        this.doneLoading();
    }
    save(): void {
        this.isLoading = true;
        let subscription3 = this.userServiceProxy
            .update(this.user)
            .pipe(
                finalize(() => {
                    this.doneLoading();
                })
            )
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
            });
        this.subscriptions.push(subscription3);
    }
    private doneLoading(): void {
        this.isLoading = false;
    }    
}
