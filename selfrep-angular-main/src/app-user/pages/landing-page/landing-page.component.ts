import {Component, Injector, OnInit} from '@angular/core';
import {ButtonAction, urlAccountLogin, urlAppHome} from "../../../shared/shared.module";
import {AppComponentBase} from "../../../shared/app-component-base";
import {Router} from "@angular/router";
import { MatDialog } from '@angular/material/dialog';
import { LpRegisterDialogComponent } from './lp-register/lp-register-dialog.component';

@Component({
  selector: 'app-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.less']
})
export class LandingPageComponent extends AppComponentBase implements OnInit {
  private registerDialog;
  constructor(
      private _dialog: MatDialog,
      injector: Injector,
      private readonly router: Router) {
      super(injector);
  }

  isLoggedIn = false;
  ButtonAction = ButtonAction;
  
  ngOnInit(): void {
    this.isLoggedIn = this.appSession.init() && !!this.appSession.user;
  }
  

  reactToAction(action: ButtonAction) {
    switch (action) {
        case ButtonAction.GetAccess: {
            if (this.appSession.init() && this.appSession.user) {
                this.router.navigateByUrl(urlAppHome).then();
                break;
            }
            this.showRegisterDialog();
            //this.router.navigateByUrl(urlAccountLogin).then();

            break;
        }
    }
  }

  showRegisterDialog(): void {
        this._dialog.closeAll();
        let dialogConfig = {
            panelClass: 'container',
            minWidth: '30vw',
            maxWidth: window.innerWidth < 768 ? '69vw' : '35vw',
            minHeight: '30vh',
            maxHeight: '100vh',
            position: {
                top: '15vh'
            },        
            disableClose: false,
            hasBackdrop: true
        };
        this.registerDialog = this._dialog.open(LpRegisterDialogComponent, dialogConfig);
    }
}
