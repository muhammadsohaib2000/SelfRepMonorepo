import { Component, Injector, OnInit, OnDestroy, AfterViewInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/app-component-base';
import { forkJoin, Subscription } from 'rxjs';
import {
  AccountServiceProxy,
  GeneralInformationServiceProxy,
  LegalProcessServiceProxy,
  UserServiceProxy
} from '@shared/service-proxies/service-proxies';
import { AppSessionService } from '@shared/session/app-session.service';
import { MatStepper } from '@angular/material/stepper';

@Component({
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.less'],
})
export class HomeComponent extends AppComponentBase implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('stepper') stepper: MatStepper;

  subscriptions: Subscription[] = [];
  legalProcess: string = '';
  isAdmin: boolean = true;
  rolesLoaded: boolean = false;
  userId: number;

  constructor(
    injector: Injector,
    private _generalInformationService: GeneralInformationServiceProxy,
    private _legalProcessService: LegalProcessServiceProxy,
    private _userService: UserServiceProxy,
    private _sessionService: AppSessionService,
    private _accountService: AccountServiceProxy,
  ) {
    super(injector);
    this.userId = _sessionService.userId;
  }

  ngOnInit(): void {
    const adminCheck = this._accountService.currentIsInRole("Admin");
    const superAdminCheck = this._accountService.currentIsInRole("Super Admin");

    const subscription = forkJoin([adminCheck, superAdminCheck]).subscribe(([isAdmin, isSuperAdmin]) => {
      this.isAdmin = isAdmin || isSuperAdmin;
      this.rolesLoaded = true;
    });
    this.subscriptions.push(subscription);

    const legalSubscription = this._generalInformationService
      .getByUserId(this.userId)
      .subscribe((response) => {
        if (response.legalProcess > 0) {
          this._legalProcessService.get(response.legalProcess).subscribe((resp) => {
            this.legalProcess = resp.name;
          });
        }
      });
    this.subscriptions.push(legalSubscription);
  }

  ngAfterViewInit(): void {
    if (this.stepper) {
      setTimeout(() => this.updateStepStyles(), 0);

      this.stepper.selectionChange.subscribe(() => {
        setTimeout(() => this.updateStepStyles(), 0);
      });
    }
  }

  updateStepStyles(): void {
    const stepHeaders = document.querySelectorAll('.mat-step-header');

    stepHeaders.forEach((header, index) => {
      const isCompleted = header.classList.contains('mat-completed');
      const isActive = header.classList.contains('mat-active');

      header.classList.remove('completed-step', 'active-step', 'default-step');

      if (isActive) {
        header.classList.add('active-step');
      } else if (isCompleted) {
        header.classList.add('completed-step');
      } else {
        header.classList.add('default-step');
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(subscription => subscription.unsubscribe());
  }
}
