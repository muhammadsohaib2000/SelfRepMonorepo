import { Component, ElementRef, Inject, Injector, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { EndUserComponent } from '@app/end-user/end-user.component';
import { AppComponentBase } from '@shared/app-component-base';
import { AccountServiceProxy, RegisterInput } from '@shared/service-proxies/service-proxies';
import { AbpSessionService } from 'abp-ng2-module';
import { LoginService } from 'account/login/login.service';
import { LpEndUserDialogComponent } from 'app-user/pages/lp-end-user/lp-end-user-dialog.component';
import { Subscription } from 'rxjs';

@Component({
  templateUrl: './lp-register-dialog.component.html',
  styleUrls: ['./lp-register-dialog.component.less']
})
export class LpRegisterDialogComponent extends AppComponentBase {
    subscriptions: Subscription[] = [];

    model: RegisterInput = new RegisterInput();
    saving = false;
    showPassword = false;
    agreement: boolean = false;
    
    constructor(
        injector: Injector,
        private _sessionService: AbpSessionService,
        private readonly _router: Router,
        private _dialogRef: MatDialogRef<LpRegisterDialogComponent>,
        private _dialog: MatDialog,
        private _accountService: AccountServiceProxy,
        private _loginService: LoginService,        
    ) {
        super(injector);
    }

    async save(form: NgForm) {
        try {
            this.saving = true;
            let result = await this._accountService.register(this.model).toPromise();
            if (result.canLogin) {
                // Authenticate
                this._loginService.authenticateModel.userNameOrEmailAddress = this.model.userName;
                this._loginService.authenticateModel.password = this.model.password;
                this._loginService.authenticate(() => {
                    this.saving = false;
                });
            }
        } catch (e) {
            this.saving = false;
        }

    }

    close(result: any): void {
        this._dialogRef.close(result);
    }

    update($event){        
        this.agreement = $event;
    }

    openEndUserDialog(): void {       
        let EndUserDialog;
    
        let dialogConfig = {
            panelClass: 'container',
            maxWidth: window.innerWidth < 768 ? '99vw' : '65vw',
            minHeight: '30vh',
            maxHeight: '80vh',
            position: {
                top: '15vh'
            },        
            disableClose: false,
            hasBackdrop: true          
        };
        EndUserDialog = this._dialog.open(LpEndUserDialogComponent, dialogConfig);
    
    }
}

