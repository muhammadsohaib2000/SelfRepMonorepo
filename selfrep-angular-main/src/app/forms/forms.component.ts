import { Component, EventEmitter, Injector, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { MatStepper } from "@angular/material/stepper";
import { AbstractControl } from "@angular/forms";
import { AppComponentBase } from "../../shared/app-component-base";
import { CustomerChildInformationComponent } from '@app/questions/customer-child-information/customer-child-information.component';
import { CustomerFormerSpouseComponent } from '@app/questions/customer-former-spouse/customer-former-spouse.component';
import { CustomerGeneralInformationComponent } from '@app/questions/customer-general-information/customer-general-information.component';
import { StepperProgressService } from '@shared/services/stepper-progress.service';
import { AppSessionService } from '@shared/session/app-session.service';

@Component({
    selector: 'app-forms',
    templateUrl: './forms.component.html',
    styleUrls: ['./forms.component.less']
})
export class FormsComponent extends AppComponentBase implements OnInit, AfterViewInit {

    @ViewChild('formStepper') stepper: MatStepper;
    @ViewChild(CustomerChildInformationComponent) customerChildInformation: CustomerChildInformationComponent;
    @ViewChild(CustomerFormerSpouseComponent) customerFormerSpouse: CustomerFormerSpouseComponent;
    @ViewChild(CustomerGeneralInformationComponent) CustomerBusyStatus: CustomerGeneralInformationComponent;

    generalStepControl: AbstractControl;
    isLoading: boolean = true;
    currentIndex: number = 0;

    stepCompletionStatus: boolean[] = [];
    readonly formKey = 'intakeForm';

    get editMode() {
        return QuestionMode.edit;
    }

    get readonlyMode() {
        return QuestionMode.readonly;
    }

    constructor(
        injector: Injector,
        private stepperService: StepperProgressService,
        private appSessionService: AppSessionService
    ) {
        super(injector);
    }

    ngOnInit(): void {
        const userKey = `${this.formKey}_${this.appSessionService.userId}`;
        this.stepCompletionStatus = this.stepperService.getCompletedSteps(userKey);
        this.currentIndex = this.stepperService.getSavedStepIndex(userKey);
    }

    ngAfterViewInit(): void {
        if (this.stepper) {
            // Apply current step after rendering
            setTimeout(() => {
                this.stepper.selectedIndex = this.currentIndex;
    
                // Delay step style application to ensure DOM is ready
                setTimeout(() => {
                    this.updateStepStyles();
                }, 10);
    
                // Reapply styles on step change
                this.stepper.selectionChange.subscribe(() => {
                    setTimeout(() => this.updateStepStyles(), 0);
                });
            }, 0);
        }
    }
    

    private updateStepStyles(): void {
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
        const userKey = `${this.formKey}_${this.appSessionService.userId}`;
        this.stepperService.saveStepIndex(userKey, this.stepper.selectedIndex);
        this.stepperService.saveCompletedSteps(userKey, this.stepCompletionStatus);
    }

    private markStepAsCompleted(index: number): void {
        this.stepCompletionStatus[index] = true;
    }

    setBusyStatus(busy: boolean) {
        this.isLoading = busy;
    }

    captureGeneralInformationAction(action: StepAction) {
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

    captureAddressInformationAction(action: StepAction) {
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

    captureExSpouseInformationAction(action: StepAction) {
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

    captureSpouseInformationAction(action: StepAction) {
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

    captureChildrenInformationAction(action: StepAction) {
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

    captureEmploymentInformation(action: StepAction) {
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

    captureRespondentEmpInformation(action: StepAction) {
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

    async updateParentResidence() {
        await this.customerChildInformation.getPossibleAddresses();
    }

    async updateCustomerFormerSpouse() {
        await this.customerFormerSpouse.ngOnInit();
    }

    updateBusyStatus() {
        // Reserved for future use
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
