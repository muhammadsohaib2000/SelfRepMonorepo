import {Component, Injector, Input, OnChanges, OnDestroy, OnInit, SimpleChanges, ViewChild} from '@angular/core';
import { NavigationEnd, Router, RouterEvent } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { MenuItem } from '@shared/layout/menu-item';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import {MatSort} from '@angular/material/sort';
import {MatSidenav} from '@angular/material/sidenav';
import {SidebarService} from '../service/sidebar.service';

@Component({
    selector: 'app-sidebar-nav-item',
    templateUrl: './sidebar-nav-item.component.html',
    styleUrls: ['./sidebar-nav-item.component.scss']
})
export class SidebarNavItemComponent extends AppComponentBase implements OnInit, OnChanges, OnDestroy {
    @Input() menuItem: MenuItem;
    @Input() deep: Number;
    @Input() index: Number;
    isActive: boolean = false;
    isExpanded: boolean = false;
    isParent: boolean = false;
    levelClass: any;
    subscriptions: Subscription[] = [];
    constructor(
        _injector: Injector,
        private _router: Router,
        private sidebarService: SidebarService
    ) {
        super(_injector);
    }
    ngOnInit(): void {
        let subscription = this._router.events.pipe(
            filter(event => event instanceof NavigationEnd)
        ).subscribe((e: RouterEvent) => {
            this.checkRouteActive(e.url);
        });
        this.subscriptions.push(subscription);
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    ngOnChanges(changes: SimpleChanges): void {
        if (this.menuItem) {
            if (this.menuItem.items && this.menuItem.items.length) {
                this.isParent = true;
            }
            this.checkRouteActive(this._router.url);
        }
    }
    showMenuItem(menuItem): boolean {
        if (menuItem.permissionName) {
            return this.permission.isGranted(menuItem.permissionName) && menuItem.hasActiveLicence;
        }
        return true && menuItem.hasActiveLicence;
    }
    onMenuItemSelected(item: MenuItem): void {
        // link action
        if (item.functionExec) {
            item.functionExec(null);
            return;
        }
        // link external url
        if (item.route.includes('http')) {
            window.open(item.route, '_blank');
            return;
        }
        // if parent toggle
        if (item.items && item.items.length) {
            this.isExpanded = !this.isExpanded;
        }
        // link route
        if (item.route && item.route.length) {
            this._router.navigate([item.route]);
        }

        if (!this.isParent && window.innerWidth < 993) {
                this.sidebarService.close();
        }
    }
    private checkRouteActive(url: string): void {
        this.isActive = url.includes(this.menuItem.route);
        this.levelClass = this.isActive ? ['itemActive level_' + this.deep] : ['level_' + this.deep];
    }
}
