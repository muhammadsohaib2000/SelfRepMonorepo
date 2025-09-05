import { ChangeDetectionStrategy, Component, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/app-component-base';
@Component({
    templateUrl: './about.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styles: [
        `.header-color{
            color: #555555 !important;
        }`
    ]
})
export class AboutComponent extends AppComponentBase {
    constructor(
        injector: Injector
    ) {
        super(injector);
    }
}
