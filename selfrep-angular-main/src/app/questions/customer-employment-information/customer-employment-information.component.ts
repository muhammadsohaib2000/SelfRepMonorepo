import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../shared/app-component-base";
import {QuestionMode, StepAction} from "../../forms/forms.component";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {
    ConfigurationServiceProxy,
    EmpInfoType,
    EmploymentInformationDto,
    EmploymentInformationServiceProxy,
    EmploymentTypeEmployeeDto,
    EmploymentTypeNotEmployedDto,
    EmploymentTypeRetiredDto,
    EmploymentTypeSelfEmployeeDto,
    EmpType,
    PaymentFrequency,
    SubscriptionServiceProxy
} from "../../../shared/service-proxies/service-proxies";
import {FooterActionType} from "../question-footer/question-footer.component";

@Component({
    selector: 'app-customer-employment-information',
    templateUrl: './customer-employment-information.component.html',
    styleUrls: ['./customer-employment-information.component.less']
})
export class CustomerEmploymentInformationComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();
    @Output() busy = new EventEmitter<boolean>();

    isFirstTime = true;

    employmentForm: FormGroup;
    employeeForm: FormGroup;
    selfEmployeeForm: FormGroup;
    notEmployedForm: FormGroup;
    retiredForm: FormGroup;

    employmentStatus: EmpType = undefined;

    multipleOwners: boolean = undefined;
    soleProprietorship: boolean = undefined;
    partnership: boolean = undefined;
    incorporation: boolean = undefined;

    hasInsuranceIncome: boolean = undefined;
    hasSocialAssistance: boolean = undefined;
    hasDisabilityIncome: boolean = undefined;
    hasTrustBeneficiary: boolean = undefined;

    hasPensionIncome: boolean = undefined;
    hasOtherIncome: boolean = undefined;

    employeeYearlyIncome: number = undefined;
    selfEmployeeYearlyIncome: number = undefined;
    notEmployeeUnemploymentInsuranceYearlyIncome: number = undefined;
    notEmployeeSocialAssistanceYearlyIncome: number = undefined;
    notEmployeeDisabilityIncomeYearlyIncome: number = undefined;
    notEmployeeTrustBeneficiaryYearlyIncome: number = undefined;
    retiredPensionIncomeYearlyIncome: number = undefined;
    retiredOtherIncomeYearlyIncome: number = undefined;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;


    get EmpTypeEmployee() {
        return EmpType._0;
    }

    get EmpTypeSelfEmployee() {
        return EmpType._1;
    }

    get EmpTypeNotEmployed() {
        return EmpType._2;
    }

    get EmpTypeRetired() {
        return EmpType._3;
    }

    get PFWeekly() {
        return PaymentFrequency._0;
    }

    get PFBiWeekly() {
        return PaymentFrequency._1;
    }

    get PFMonthly() {
        return PaymentFrequency._2;
    }

    constructor(
        injector: Injector,
        private readonly employmentService: EmploymentInformationServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy
    ) {
        super(injector);
    }

    async ngOnInit() {
         // check onetime subscription
         this.haveActiveOneTimeSubscription = await this.subscriptionServiceProxy
         .haveActiveOneTimeSubscription()
         .toPromise();
         const isFormCompleted = await this.configurationService.getIsFormsCompleted().toPromise();

        // check if previous data exists
        let existingData = await this.employmentService.get(EmpInfoType._0).toPromise();
        console.log('Employment info: ', existingData);

        this.isUpdate = existingData.userId ? true : false;
        this.elementId = existingData.userId ? existingData.id : -1;

        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }
        
        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        this.initForm(existingData.userId ? existingData : undefined);
        this.busy.emit(false);
    }

    initForm(data?: EmploymentInformationDto) {
        this.employmentForm = new FormGroup({
            employmentStatus: new FormControl({
                value: data ? data.employmentStatus : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
        });
        if (data) {
            switch (data.employmentStatus) {
                case EmpType._0: // Employee
                    this.initEmployeeForm(data.employmentTypeEmployee);
                    break;
                case EmpType._1: // SelfEmployed
                    this.toggleMultipleOwners(data.employmentTypeSelfEmployee.multipleOwners);
                    this.togglePartnership(data.employmentTypeSelfEmployee.partnership);
                    this.toggleIncorporation(data.employmentTypeSelfEmployee.incorporation);
                    // if (!this.multipleOwners) {
                    //     this.toggleSoleProp(data.employmentTypeSelfEmployee.soleProprietorship);
                    // } else {
                    //     this.toggle
                    // }
                    this.initSelfEmployeeForm(data.employmentTypeSelfEmployee);                    
                    break;
                case EmpType._2: // NotEmployed
                    this.initNotEmployedForm(data.employmentTypeNotEmployed);
                    this.toggleInsurance(data.employmentTypeNotEmployed.unemploymentInsurance);
                    this.toggleSocialAssistance(data.employmentTypeNotEmployed.socialAssistance);
                    this.toggleDisability(data.employmentTypeNotEmployed.disabilityIncome);
                    this.toggleBeneficiary(data.employmentTypeNotEmployed.trustBeneficiary);
                    break;
                case EmpType._3: // Retired
                    this.initRetiredForm(data.employmentTypeRetired);
                    break;
            }
            this.activateForm(data.employmentStatus, data);
        }
    }

    private initEmployeeForm(data?: EmploymentTypeEmployeeDto) {
        this.employeeForm = new FormGroup({
            employerName: new FormControl<string>({
                value: data ? data.employerName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.employmentStatus === EmpType._0 ? [Validators.minLength(1), Validators.required] : undefined),
            jobTitle: new FormControl<string>({
                value: data ? data.jobTitle : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.employmentStatus === EmpType._0 ? [Validators.minLength(1), Validators.required] : undefined),
            employerAddress: new FormControl<string>({
                value: data ? data.employerAddress : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.employmentStatus === EmpType._0 ? [Validators.minLength(1), Validators.required] : undefined),
            paymentFrequency: new FormControl<PaymentFrequency>({
                value: data ? data.paymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.employmentStatus === EmpType._0 ? [Validators.required] : undefined),
            income: new FormControl<number>({
                value: data ? data.income : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.employmentStatus === EmpType._0 ? [Validators.required] : undefined)
        })
    }

    private initSelfEmployeeForm(data?: EmploymentTypeSelfEmployeeDto) {
        this.selfEmployeeForm = new FormGroup({
            companyName: new FormControl<string>({
                value: data ? data.companyName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.minLength(1), Validators.required]),
            multipleOwners: new FormControl<boolean>({
                value: data ? data.multipleOwners : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required]),
            ownershipPercent: new FormControl<number>({
                value: data ? data.ownershipPercent : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [
                Validators.min(0),
                Validators.max(100)]),
            soleProprietorship: new FormControl<boolean>({
                value: data ? data.soleProprietorship : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            partnership: new FormControl<boolean>({
                value: data ? data.partnership : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            incorporation: new FormControl<boolean>({
                value: data ? data.incorporation : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            paymentFrequency: new FormControl<PaymentFrequency>({
                value: data ? data.paymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.employmentStatus === EmpType._1 ? [Validators.required] : undefined),
            income: new FormControl<number>({
                value: data ? data.income : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.employmentStatus === EmpType._1 ? [Validators.required] : undefined)
        });
    }

    private initNotEmployedForm(data?: EmploymentTypeNotEmployedDto) {
        this.notEmployedForm = new FormGroup({
            unemploymentInsurance: new FormControl<boolean>({
                value: data ? data.unemploymentInsurance : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            insuranceIncome: new FormControl<number>({
                value: data ? data.insuranceIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            insurancePaymentFrequency: new FormControl<PaymentFrequency>({
                value: data ? data.insurancePaymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),

            socialAssistance: new FormControl<boolean>({
                value: data ? data.socialAssistance : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            assistanceIncome: new FormControl<number>({
                value: data ? data.assistanceIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            assistancePaymentFrequency: new FormControl<PaymentFrequency>({
                value: data ? data.assistancePaymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),

            disabilityIncome: new FormControl<boolean>({
                value: data ? data.disabilityIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            disabilityIncomePayment: new FormControl<number>({
                value: data ? data.disabilityIncomePayment : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            disabilityPaymentFrequency: new FormControl<PaymentFrequency>({
                value: data ? data.disabilityPaymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),

            trustBeneficiary: new FormControl<boolean>({
                value: data ? data.trustBeneficiary : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            beneficiaryIncome: new FormControl<number>({
                value: data ? data.beneficiaryIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            beneficiaryPaymentFrequency: new FormControl<PaymentFrequency>({
                value: data ? data.beneficiaryPaymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
        });
    }

    private initRetiredForm(data?: EmploymentTypeRetiredDto) {
        this.hasPensionIncome = undefined;
        this.hasOtherIncome = undefined;

        this.retiredForm = new FormGroup({
            pensionIncome: new FormControl({
                value: data ? data.pensionIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            pensionIncomePayment: new FormControl({
                value: data ? data.pensionIncomePayment : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.hasPensionIncome ? [Validators.required] : undefined),
            pensionPaymentFrequency: new FormControl({
                value: data ? data.pensionPaymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.hasPensionIncome ? [Validators.required] : undefined),

            otherIncome: new FormControl({
                value: data ? data.otherIncome : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            otherIncomePayment: new FormControl({
                value: data ? data.otherIncomePayment : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.hasOtherIncome ? [Validators.required] : undefined),
            otherPaymentFrequency: new FormControl({
                value: data ? data.otherIncomePaymentFrequency : PaymentFrequency._2,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, this.hasOtherIncome ? [Validators.required] : undefined),

        });
    }

    async captureAction(actionType: FooterActionType) {
        switch (actionType) {
            case FooterActionType.Next: {
                await this.doNext();
                break;
            }
            case FooterActionType.Previous: {
                this.action.emit(StepAction.Previous);
            }
        }
    }

    private async doNext() {
        if (this.isFirstTime) {
            const result = await this.save();
            if (result) {
                await this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async save() {
        this.busy.emit(true);
        // this.generalInformationForm.markAllAsTouched();
        if (this.employmentForm.valid) {
            const model = new EmploymentInformationDto({
                employmentStatus: (this.employmentForm.value.employmentStatus as EmpType),
                employmentInformationType: EmpInfoType._0,
                employmentTypeEmployee: undefined,
                employmentTypeEmployeeId: undefined,
                employmentTypeSelfEmployee: undefined,
                employmentTypeSelfEmployedId: undefined,
                employmentTypeNotEmployed: undefined,
                employmentTypeNotEmployedId: undefined,
                employmentTypeRetired: undefined,
                employmentTypeRetiredId: undefined,
                userId: this.appSession.userId,
                id: this.elementId,
            });

            switch (this.employmentStatus) {
                case EmpType._0:
                    model.employmentTypeEmployee = new EmploymentTypeEmployeeDto({
                        employerName: this.employeeForm.value.employerName as string,
                        employerAddress: this.employeeForm.value.employerAddress as string,
                        jobTitle: this.employeeForm.value.jobTitle as string,
                        paymentFrequency: this.employeeForm.value.paymentFrequency as PaymentFrequency,
                        income: this.employeeForm.value.income as number,
                        id: -1
                    });
                    break;
                case EmpType._1:
                    model.employmentTypeSelfEmployee = new EmploymentTypeSelfEmployeeDto({
                        companyName: this.selfEmployeeForm.value.companyName as string,
                        multipleOwners: this.selfEmployeeForm.value.multipleOwners as boolean,
                        ownershipPercent: this.selfEmployeeForm.value.ownershipPercent as number,
                        incorporation: this.selfEmployeeForm.value.incorporation as boolean,
                        partnership: this.selfEmployeeForm.value.partnership as boolean,
                        soleProprietorship: this.selfEmployeeForm.value.soleProprietorship as boolean,
                        income: this.selfEmployeeForm.value.income as number,
                        paymentFrequency: this.selfEmployeeForm.value.paymentFrequency as PaymentFrequency,

                        id: -1
                    })
                    break;
                case EmpType._2:
                    model.employmentTypeNotEmployed = new EmploymentTypeNotEmployedDto({
                        unemploymentInsurance: this.hasInsuranceIncome,
                        insuranceIncome: this.notEmployedForm.value.insuranceIncome as number,
                        insurancePaymentFrequency: this.notEmployedForm.value.insurancePaymentFrequency as PaymentFrequency,

                        disabilityIncome: this.hasDisabilityIncome,
                        disabilityIncomePayment: this.notEmployedForm.value.disabilityIncomePayment as number,
                        disabilityPaymentFrequency: this.notEmployedForm.value.disabilityPaymentFrequency as PaymentFrequency,

                        socialAssistance: this.hasSocialAssistance,
                        assistanceIncome: this.notEmployedForm.value.assistanceIncome as number,
                        assistancePaymentFrequency: this.notEmployedForm.value.assistancePaymentFrequency as PaymentFrequency,

                        trustBeneficiary: this.hasTrustBeneficiary,
                        beneficiaryIncome: this.notEmployedForm.value.beneficiaryIncome as number,
                        beneficiaryPaymentFrequency: this.notEmployedForm.value.beneficiaryPaymentFrequency as PaymentFrequency,

                        id: -1
                    })
                    break;
                case EmpType._3:
                    model.employmentTypeRetired = new EmploymentTypeRetiredDto({
                        pensionIncome: this.retiredForm.value.pensionIncome as boolean,
                        pensionIncomePayment: this.retiredForm.value.pensionIncomePayment as number,
                        pensionPaymentFrequency: this.retiredForm.value.pensionPaymentFrequency as PaymentFrequency,

                        otherIncome: this.retiredForm.value.otherIncome as boolean,
                        otherIncomePayment: this.retiredForm.value.otherIncomePayment as number,
                        otherIncomePaymentFrequency: this.retiredForm.value.otherPaymentFrequency as PaymentFrequency,

                        id: -1
                    })
                    break;
            }

            let result = (this.isUpdate ? await this.employmentService.update(model).toPromise() : await this.employmentService.create(model).toPromise());
            abp.notify.success(this.l('SavedSuccessfully'));
            this.busy.emit(false);
            return !!result?.userId;
        }
    }

    async activateForm(form: EmpType, data?: EmploymentInformationDto) {
        if (!data) data = await this.employmentService.get(EmpInfoType._0).toPromise();

        this.employeeForm = undefined;
        this.selfEmployeeForm = undefined;
        this.notEmployedForm = undefined;
        this.retiredForm = undefined;

        this.employmentStatus = form;
        switch (form) {
            case EmpType._0:
                this.initEmployeeForm(data ? data.employmentTypeEmployee : undefined);
                break;
            case EmpType._1:
                this.initSelfEmployeeForm(data ? data.employmentTypeSelfEmployee : undefined)
                break;
            case EmpType._2:
                this.initNotEmployedForm(data ? data.employmentTypeNotEmployed : undefined)
                break;
            case EmpType._3:
                this.initRetiredForm(data ? data.employmentTypeRetired : undefined)
                break;
        }
    }

    toggleMultipleOwners(value: boolean) {
        this.multipleOwners = value;
        this.soleProprietorship = this.multipleOwners ? false : undefined;
    }

    toggleSoleProp(value: boolean) {
        this.soleProprietorship = value;
        if (this.soleProprietorship) {
            this.partnership = false;
            this.incorporation = false;
            this.multipleOwners = false;
        } else {
            this.partnership = undefined;
            this.incorporation = undefined;
            this.multipleOwners = undefined;
        }
    }

    togglePartnership(value: boolean) {
        this.partnership = value;
        this.incorporation = !value;
    }

    toggleIncorporation(value: boolean) {
        this.incorporation = value;
    }

    toggleInsurance(value: boolean) {
        console.log('Toggled Insurance', value);
        this.hasInsuranceIncome = value;
    }

    toggleSocialAssistance(value: boolean) {
        console.log('Toggled Assistance', value);
        this.hasSocialAssistance = value;
    }

    toggleDisability(value: boolean) {
        console.log('Toggled Disability', value);
        this.hasDisabilityIncome = value;
    }

    toggleBeneficiary(value: boolean) {
        console.log('Toggled Beneficiary', value);
        this.hasTrustBeneficiary = value;
    }

    togglePension(value: boolean) {
        this.hasPensionIncome = value;
    }

    toggleOther(value: boolean) {
        this.hasOtherIncome = value;
    }

    getEmployeeYearlyIncome() {
        if (this.employeeForm.value.paymentFrequency !== undefined) {
            const paymentFrequency = this.employeeForm.value.paymentFrequency as PaymentFrequency;
            const income = this.employeeForm.value.income as number;
            this.employeeYearlyIncome = this.calculateYearlyIncome(income, paymentFrequency);
        }
    }

    getSelfEmployeeYearlyIncome() {
        if (this.selfEmployeeForm.value.paymentFrequency !== undefined) {
            const paymentFrequency = this.selfEmployeeForm.value.paymentFrequency as PaymentFrequency;
            const income = this.selfEmployeeForm.value.income as number;
            this.selfEmployeeYearlyIncome = this.calculateYearlyIncome(income, paymentFrequency);
        }
    }

    getNotEmployeeUnemploymentInsuranceYearlyIncome() {
        if (this.notEmployedForm.value.insurancePaymentFrequency !== undefined) {
            const paymentFrequency = this.notEmployedForm.value.insurancePaymentFrequency as PaymentFrequency;
            const income = this.notEmployedForm.value.insuranceIncome as number;
            this.notEmployeeUnemploymentInsuranceYearlyIncome = this.calculateYearlyIncome(income, paymentFrequency);
        }
    }

    getNotEmployeeSocialAssistanceYearlyIncome() {
        if (this.notEmployedForm.value.assistancePaymentFrequency !== undefined) {
            const paymentFrequency = this.notEmployedForm.value.assistancePaymentFrequency as PaymentFrequency;
            const income = this.notEmployedForm.value.assistanceIncome as number;
            this.notEmployeeSocialAssistanceYearlyIncome = this.calculateYearlyIncome(income, paymentFrequency);
        }
    }

    getNotEmployeeDisabilityIncomeYearlyIncome() {
        if (this.notEmployedForm.value.disabilityPaymentFrequency !== undefined) {
            const paymentFrequency = this.notEmployedForm.value.disabilityPaymentFrequency as PaymentFrequency;
            const income = this.notEmployedForm.value.disabilityIncomePayment as number;
            this.notEmployeeDisabilityIncomeYearlyIncome = this.calculateYearlyIncome(income, paymentFrequency);
        }
    }

    getNotEmployeeTrustBeneficiaryYearlyIncome() {
        if (this.notEmployedForm.value.beneficiaryPaymentFrequency !== undefined) {
            const paymentFrequency = this.notEmployedForm.value.beneficiaryPaymentFrequency as PaymentFrequency;
            const income = this.notEmployedForm.value.beneficiaryIncome as number;
            this.notEmployeeTrustBeneficiaryYearlyIncome = this.calculateYearlyIncome(income, paymentFrequency);
        }
    }

    getRetiredPensionIncomeYearlyIncome() {
        if (this.retiredForm.value.pensionPaymentFrequency !== undefined) {
            const paymentFrequency = this.retiredForm.value.pensionPaymentFrequency as PaymentFrequency;
            const income = this.retiredForm.value.pensionIncomePayment as number;
            this.retiredPensionIncomeYearlyIncome = this.calculateYearlyIncome(income, paymentFrequency);
        }
    }

    getRetiredOtherIncomeYearlyIncome() {
        if (this.retiredForm.value.otherPaymentFrequency !== undefined) {
            const paymentFrequency = this.retiredForm.value.otherPaymentFrequency as PaymentFrequency;
            const income = this.retiredForm.value.otherIncomePayment as number;
            this.retiredOtherIncomeYearlyIncome = this.calculateYearlyIncome(income, paymentFrequency);
        }
    }

}

