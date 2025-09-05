import { Component, Injector, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatStepper } from "@angular/material/stepper";
import { AbstractControl } from "@angular/forms";
import { AppComponentBase } from "../../../../shared/app-component-base";
import { StepperProgressService } from "@shared/services/stepper-progress.service";

@Component({
    selector: 'app-forms-child-support-property',
    templateUrl: './forms-financial-child-support.component.html',
    styleUrls: ['./forms-financial-child-support.component.less']
})
export class FormsFinancialChildSupportComponent extends AppComponentBase implements OnInit, AfterViewInit {

    @ViewChild('formStepper') stepper: MatStepper;
    generalStepControl: AbstractControl;

    stepCompletionStatus: boolean[] = [];
    currentIndex: number = 0;
    readonly formKey = 'financialChildSupportForm';

    get editMode() {
        return QuestionMode.edit;
    }

    get readonlyMode() {
        return QuestionMode.readonly;
    }

    constructor(
        injector: Injector,
        private stepperService: StepperProgressService
    ) {
        super(injector);
    }

    ngOnInit(): void {
        this.stepCompletionStatus = this.stepperService.getCompletedSteps(this.formKey);
        if (!this.stepCompletionStatus || this.stepCompletionStatus.length === 0) {
            const stepCount = document.querySelectorAll('.mat-step-header').length;
            this.stepCompletionStatus = Array(stepCount).fill(false);
        }
        this.currentIndex = this.stepperService.getSavedStepIndex(this.formKey) || 0;
    }

    ngAfterViewInit(): void {
        if (this.stepper) {
            setTimeout(() => {
                this.stepper.selectedIndex = this.currentIndex;
                this.updateStepStyles();
            }, 0);
        }
    }

    private doNext() {
        this.markStepAsCompleted(this.stepper.selectedIndex);
        this.stepper.next();
        this.saveStepProgress();
        this.updateStepStyles();
    }

    private doBack() {
        this.stepper.previous();
        this.saveStepProgress();
        this.updateStepStyles();
    }

    private saveStepProgress(): void {
        this.stepperService.saveStepIndex(this.formKey, this.stepper.selectedIndex);
        this.stepperService.saveCompletedSteps(this.formKey, this.stepCompletionStatus);
    }

    private markStepAsCompleted(index: number): void {
        this.stepCompletionStatus[index] = true;
    }

    private updateStepStyles(): void {
        setTimeout(() => {
            const stepHeaders = document.querySelectorAll('.mat-step-header');
            stepHeaders.forEach((header, index) => {
                header.classList.remove('completed-step', 'active-step', 'default-step');
                if (this.stepCompletionStatus[index]) {
                    header.classList.add('completed-step');
                } else if (index === this.stepper.selectedIndex) {
                    header.classList.add('active-step');
                } else {
                    header.classList.add('default-step');
                }
            });
        }, 0);
    }

    captureSubFormAction(action: StepAction) {
        switch (action) {
            case StepAction.Next: {
                this.doNext();
                break;
            }
            case StepAction.Previous: {
                this.doBack();
                break;
            }
        }
    }
}

export enum QuestionMode {
    readonly = 'readonly',
    edit = 'edit'
}

export enum StepAction {
    Previous,
    Next
}
