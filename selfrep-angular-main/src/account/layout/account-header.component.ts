import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
    selector: 'account-header',
    templateUrl: './account-header.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AccountHeaderComponent { }
