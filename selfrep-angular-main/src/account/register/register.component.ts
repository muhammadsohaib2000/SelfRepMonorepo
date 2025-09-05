import {Component, Injector} from '@angular/core';
import {Router} from '@angular/router';
import {AppComponentBase} from '@shared/app-component-base';
import {
    AccountServiceProxy,
    RegisterInput,
} from '@shared/service-proxies/service-proxies';
import {LoginService} from '../login/login.service';
import {NgForm} from "@angular/forms";
import { MatDialog } from '@angular/material/dialog';
import { LpEndUserDialogComponent } from 'app-user/pages/lp-end-user/lp-end-user-dialog.component';

@Component({
    templateUrl: './register.component.html',
    styles: [
        `
            mat-form-field {
                width: 100%;
            }

            mat-checkbox {
                padding-bottom: 5px;
            }
        `
    ]
})
export class RegisterComponent extends AppComponentBase {
    model: RegisterInput = new RegisterInput();
    saving = false;
    showPassword = false;

    agreement: boolean = false;

    constructor(
        injector: Injector,
        private _accountService: AccountServiceProxy,
        private _router: Router,
        private _loginService: LoginService,
        private _dialog: MatDialog,
    ) {
        super(injector);
    }

    back(): void {
        this._router.navigate(['/login']);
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


//import { Component, Injector } from '@angular/core';
//import { Router } from '@angular/router';
//import { finalize } from 'rxjs/operators';
//import { AppComponentBase } from '@shared/app-component-base';
//import {
//  AccountServiceProxy,
//  RegisterInput,
//  RegisterOutput
//} from '@shared/service-proxies/service-proxies';
//import { AppAuthService } from '@shared/auth/app-auth.service';
//@Component({
//  templateUrl: './register.component.html'
//})
//export class RegisterComponent extends AppComponentBase {
//  model: RegisterInput = new RegisterInput();
//  saving = false;
//  constructor(
//    injector: Injector,
//    private _accountService: AccountServiceProxy,
//    private _router: Router,
//    private authService: AppAuthService
//  ) {
//    super(injector);
//  }
//  save(): void {
//    this.saving = true;
//    this._accountService
//      .register(this.model)
//      .pipe(
//        finalize(() => {
//          this.saving = false;
//        })
//      )
//      .subscribe((result: RegisterOutput) => {
//        if (!result.canLogin) {
//          this.notify.success(this.l('SuccessfullyRegistered'));
//          this._router.navigate(['/login']);
//          return;
//        }
//        // Autheticate
//        this.saving = true;
//        this.authService.authenticateModel.userNameOrEmailAddress = this.model.userName;
//        this.authService.authenticateModel.password = this.model.password;
//        this.authService.authenticate(() => {
//          this.saving = false;
//        });
//      });
//  }
//}
