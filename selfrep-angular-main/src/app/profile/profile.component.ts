import { Component, Injector, OnInit, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AccountServiceProxy, ProfileDto, ProfileDtoPagedResultDto, ProfileServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PagedListingComponentBase, PagedRequestDto } from 'shared/paged-listing-component-base';
import { CreateProfileDialogComponent } from './create-profile/create-profile-dialog/create-profile-dialog.component';
import { EditProfileDialogComponent } from './edit-profile/edit-profile-dialog/edit-profile-dialog.component';

class PagedProfileRequestDto extends PagedRequestDto {
  keyword: string;
  userId: number;
  sortField: string;
  descending: boolean;
}

@Component({  
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.less']
})
export class ProfileComponent extends PagedListingComponentBase<ProfileDto> implements OnDestroy  {
  
  profiles: ProfileDto[] = [];
  keyword = '';  
  userId: number;
  subscriptions: Subscription[] = [];

  constructor(
      injector: Injector,
      private _profileService: ProfileServiceProxy,
      private _dialog: MatDialog,
      private _accountService: AccountServiceProxy
  ) {
      super(injector);      
    }

  ngOnInit(): void {
    this.refresh();
  }
  ngOnDestroy(): void {
      this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  createProfile(): void {
    this.showCreateOrEditProfileDialog();
  }

  editProfile(task: ProfileDto): void {
    this.showCreateOrEditProfileDialog(task.id);
  }

  protected list(request: PagedProfileRequestDto, pageNumber: number, finishedCallback: Function): void {
    request.keyword = this.keyword;
    request.userId = this.appSession.user.id;
    request.sortField = this.sortField;
    request.descending = this.descending;

    let subscription1 = this._profileService
            .getAll(request.keyword, request.sortField, request.descending, 
              request.skipCount, request.maxResultCount)
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: ProfileDtoPagedResultDto) => {
                this.profiles = result.items;
                this.showPaging(result, pageNumber);
            });
        this.subscriptions.push(subscription1);
  }

  protected delete(entity: ProfileDto): void {
    abp.message.confirm(
      this.l('ProfileDeleteWarningMessage', entity.firstname),
      ' ',
      (result: boolean) => {
          if (result) {
              let subscription2 = this._profileService.delete(entity.id).subscribe(() => {
                  abp.notify.success(this.l('SuccessfullyDeleted'));
                  this.refresh();
              });
              this.subscriptions.push(subscription2);
          }
      }
  );
  }

  private showCreateOrEditProfileDialog(id?: number): void {
    let createOrEditProfileDialog;
    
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
        createOrEditProfileDialog = this._dialog.open(CreateProfileDialogComponent, dialogConfig);
    } else {
        createOrEditProfileDialog = this._dialog.open(EditProfileDialogComponent, dialogConfig);
    }
    let subscription4 = createOrEditProfileDialog.afterClosed().subscribe(result => {
        if (result) {
            this.refresh();
        }
    });
    this.subscriptions.push(subscription4);
  }

}
