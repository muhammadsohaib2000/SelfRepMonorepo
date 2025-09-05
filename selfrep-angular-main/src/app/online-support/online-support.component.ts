import { AfterViewInit, Component, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/app-component-base';
import { MessageServiceProxy } from '@shared/service-proxies/service-proxies';
import { log } from 'console';
@Component({
    templateUrl: './online-support.component.html',
    styleUrls: [
        './online-support.component.less'
    ]
})
export class OnlineSupportComponent extends AppComponentBase implements AfterViewInit {
    constructor(
        injector: Injector,
        private readonly messageService: MessageServiceProxy
    ) {
        super(injector);
    }

    panelOpenState = false;
    emailSubject = "";
    emailContent = "";

    ngAfterViewInit(): void {
        //changed for mat-sidenav
        //$.AdminBSB.leftSideBar.setMenuHeight();
    }

    async save() {
        console.log("save");
        
        await this.messageService.sendSupportEmail(this.emailSubject, this.emailContent).toPromise();
        this.emailSubject = "";
        this.emailContent = "";
        this.notify.info("Email sent");

    }
}
