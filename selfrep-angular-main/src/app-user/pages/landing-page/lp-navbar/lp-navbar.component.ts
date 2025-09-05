import { Component, Injector, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { LpLoginDialogComponent } from '../lp-login/lp-login-dialog.component';
import { AppComponentBase } from '@shared/app-component-base';
import { LpRegisterDialogComponent } from '../lp-register/lp-register-dialog.component';

@Component({
  selector: 'app-lp-navbar',
  templateUrl: './lp-navbar.component.html',
  styleUrls: ['./lp-navbar.component.less']
})
export class LpNavbarComponent extends AppComponentBase implements OnInit {
  private loginDialog;
  private registerDialog;
  @Input() isLoggedIn: boolean = false;

  constructor(
    injector: Injector,
    private _dialog: MatDialog,
    private router: Router 

   ) {
    super(injector);
    }

  ngOnInit(): void {
  }

  showLoginDialog(): void {
    if (this.isLoggedIn) {
        this.router.navigateByUrl('/app/home');
        return;
      }
  
        let dialogConfig = {
            panelClass: 'container',
            maxWidth: window.innerWidth < 768 ? '99vw' : '20vw',
            minHeight: '30vh',
            maxHeight: '80vh',
            position: {
                top: '60px',
                right: '20px'
            },
            data: { openRegisterDialog: this.showRegisterDialog.bind(this) },
            disableClose: false,
            hasBackdrop: true
        };
        this.loginDialog = this._dialog.open(LpLoginDialogComponent, dialogConfig);
    }

    showRegisterDialog(): void {
        this._dialog.closeAll();
        let dialogConfig = {
            panelClass: 'container',
            maxWidth: window.innerWidth < 768 ? '99vw' : '20vw',
            minHeight: '30vh',
            maxHeight: '80vh',
            position: {
                top: '60px',
            },
            data: null,
            disableClose: false,
            hasBackdrop: true
        };
        this.registerDialog = this._dialog.open(LpRegisterDialogComponent, dialogConfig);
    }    
}
