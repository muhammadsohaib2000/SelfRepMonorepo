import {Component, EventEmitter, Input, OnInit, Output} from '@angular/core';

@Component({
    selector: 'app-question-footer',
    templateUrl: './question-footer.component.html',
    styleUrls: ['./question-footer.component.less']
})
export class QuestionFooterComponent implements OnInit {

    @Input() btnPreviousVisible = true;
    @Input() btnSaveAndExitVisible = true;
    @Input() lastStep: boolean = false;
    @Input() btnNextVisible = true;
    @Output() action = new EventEmitter<FooterActionType>();
    @Input() isFirstTime = false;

    nextOrSave :string = "Next";

    constructor() {
    }

    ngOnInit(): void {
        this.nextOrSave = this.lastStep? "Save":"Next";
    }

    doPrevious() {
        this.action.emit(FooterActionType.Previous);
    }

    doSaveAndExit() {
        this.action.emit(FooterActionType.SaveAndExit);
    }

    doNext() {
        if (this.lastStep) {
            this.action.emit(FooterActionType.SaveAndExit);
        }
        else {
            this.action.emit(FooterActionType.Next);
        }
    }

}

export enum FooterActionType {
    Previous,
    SaveAndExit,
    Next
}
