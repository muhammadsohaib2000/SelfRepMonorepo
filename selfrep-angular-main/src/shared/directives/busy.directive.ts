import { Directive, ElementRef, Input } from '@angular/core';

@Directive({
    selector: '[busy]',
})
export class BusyDirective {

    constructor(private _element: ElementRef) { }

    @Input() set busy(isBusy: boolean) {
        this.refreshState(isBusy);
    }

    refreshState(isBusy: boolean): void {
        if (isBusy === undefined) {
            return;
        }

        if (isBusy) {
            abp.ui.setBusy(this._element.nativeElement);
        } else {
            abp.ui.clearBusy(this._element.nativeElement);
        }
    }
}
//
//
// IMPORTANT
// changed back to old version the new commented version fire browser errors.
//

//import {
//    AfterViewInit,
//    Directive,
//    ElementRef,
//    Injectable,
//    Input,
//    OnChanges, SimpleChanges
//} from '@angular/core';

//@Directive({
//    selector: '[busy]'
//})
//@Injectable()
//export class BusyDirective implements AfterViewInit, OnChanges {
//    @Input('busy') loading: boolean;
//    private $element: JQuery;

//    constructor(private _element: ElementRef) { }

//    ngAfterViewInit(): void {
//        this.$element = $(this._element.nativeElement);
//    }

//    ngOnChanges(changes: SimpleChanges): void {

//        if (changes['loading'].currentValue) {
//            abp.ui.setBusy(this._element.nativeElement);
//        } else {
//            abp.ui.clearBusy(this._element.nativeElement);
//        }
//    }
//}



