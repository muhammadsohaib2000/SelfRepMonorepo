import { Component, Inject, Injector, OnDestroy, OnInit, Optional } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { ProfileDto, ProfileServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-edit-profile-dialog',
  templateUrl: './edit-profile-dialog.component.html',
  styleUrls: ['./edit-profile-dialog.component.less']
})
export class EditProfileDialogComponent extends AppComponentBase
implements OnInit, OnDestroy {

  saving = false;
  profile: ProfileDto = new ProfileDto();
  subscriptions: Subscription[] = [];
  
  namePattern = '^[a-zA-Z ]*$';
  phonePattern = "[- +()0-9]+"; 
  emailPattern = "^[a-z0-9._%+-]+@[a-z0-9.-]+.[a-z]{2,4}$";

  constructor(
      injector : Injector, 
      public _profileService : ProfileServiceProxy, 
      private _dialogRef : MatDialogRef<EditProfileDialogComponent>,
      @Optional() @Inject(MAT_DIALOG_DATA) private _id: number
    ) {
    super(injector);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  ngOnInit(): void {
    let subscription1 = this._profileService.get(this._id).subscribe(result => {
      this.profile = result;
      this.profile.firstname = result.firstname;
    });

    this.subscriptions.push(subscription1);
  }

  save(): void {    
    this.saving = true;
    let subscription2 = this._profileService
        .update(this.profile)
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

}
