import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { CreateProfileDto, ProfileServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-create-profile-dialog',
  templateUrl: './create-profile-dialog.component.html',
  styleUrls: ['./create-profile-dialog.component.less']
})
export class CreateProfileDialogComponent extends AppComponentBase implements OnInit, OnDestroy {

  saving = false;
  profile: CreateProfileDto = new CreateProfileDto();
  checkedRolesMap: { [key: string]: boolean } = {};
  defaultRoleCheckedStatus = false;
  subscriptions: Subscription[] = [];

  namePattern = '^[a-zA-Z ]*$';
  phonePattern = "[- +()0-9]+"; 
  emailPattern = "^[a-z0-9._%+-]+@[a-z0-9.-]+.[a-z]{2,4}$";

  constructor(injector : Injector, public _profileService:ProfileServiceProxy, private _dialogRef: MatDialogRef<CreateProfileDialogComponent>) {
    super(injector);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  ngOnInit(): void {
  }

  save(): void {
    this.saving = true;
    let subscription = this._profileService
        .create(this.profile)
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
