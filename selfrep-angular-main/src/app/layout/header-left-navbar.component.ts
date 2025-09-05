import { Component, ChangeDetectionStrategy, OnInit, OnDestroy } from '@angular/core';
import { LayoutStoreService } from '@shared/layout/layout-store.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'header-left-navbar',
  templateUrl: './header-left-navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HeaderLeftNavbarComponent implements OnInit, OnDestroy {
  sidebarExpanded: boolean;
  subscriptions: Subscription[] = [];

  constructor(private _layoutStore: LayoutStoreService) {}
  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  ngOnInit(): void {
    let subscription = this._layoutStore.sidebarExpanded.subscribe((value) => {
      this.sidebarExpanded = value;
    });
    this.subscriptions.push(subscription);
  }

  toggleSidebar(): void {
    this._layoutStore.setSidebarExpanded(!this.sidebarExpanded);
  }
}
