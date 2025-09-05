import {Component, EventEmitter, Injector, Input, OnInit, Output} from '@angular/core';
import {AppComponentBase} from "../../../shared/app-component-base";
import {FormControl, FormGroup, Validators} from "@angular/forms";
import {Dayjs} from "dayjs";
import {QuestionMode, StepAction} from '@app/forms/forms.component';
import {
    AddressInformationServiceProxy,
    ChildrenInformationDto,
    ChildrenInformationServiceProxy, ConfigurationServiceProxy, ExSpouseInformationServiceProxy, GeneralInformationServiceProxy,
    SpouseInformationServiceProxy,
    SubscriptionServiceProxy
} from '@shared/service-proxies/service-proxies';
import {FooterActionType} from '../question-footer/question-footer.component';
import {ActionType, ItemChildAction} from './item-child/item-child.component';
import {Router} from '@angular/router';
import {forEach} from "lodash-es";

@Component({
    selector: 'app-customer-child-information',
    templateUrl: './customer-child-information.component.html',
    styleUrls: ['./customer-child-information.component.less']
})
export class CustomerChildInformationComponent extends AppComponentBase implements OnInit {

    @Input() mode: QuestionMode = QuestionMode.edit;
    @Output() action = new EventEmitter<StepAction>();
    @Output() busy = new EventEmitter<boolean>();

    hasChild: boolean = false;
    applicantAddress: string = undefined;
    currentSpouseAddress: string = undefined;

    isFirstTime = true;
    childrenList: ChildrenInformationDto[] = [];

    possibleAddresses: PossibleAddress[] = [];

    isEmployed: boolean = undefined;
    childSelected: number = undefined;

    form: FormGroup;

    haveActiveOneTimeSubscription = false;
    isUpdate = false;
    elementId = -1;

    minBirthDate: Date;
    maxBirthDate: Date;

    constructor(
        injector: Injector,
        router: Router,
        private readonly _childrenInformationService: ChildrenInformationServiceProxy,
        private readonly _spouseInformationService: SpouseInformationServiceProxy,
        private readonly _addressInformationService: AddressInformationServiceProxy,
        private readonly _generalInformationService: GeneralInformationServiceProxy,
        private readonly subscriptionServiceProxy: SubscriptionServiceProxy,
        private readonly configurationService: ConfigurationServiceProxy
    ) {
        super(injector);
        // router.events.forEach((event) => {
        //     if (event instanceof NavigationStart) {
        //         if (this.mode == QuestionMode.edit && this.isFirstTime) {
        //             if (this.childrenList.length > 0) {
        //                 this.childrenList.forEach(element => {
        //                     this.deleteChild(element.id);
        //                 });
        //             }
        //         }
        //     }
        // });
    }

    get todayDate() {
        let currDate = new Date();
        currDate.setUTCHours(5, 0, 0);        
        return currDate;
    }

    async ngOnInit() {
        const today = new Date();
        this.minBirthDate = today; // User must be born today or earlier
        this.maxBirthDate = new Date(today.getFullYear() - 90, today.getMonth(), today.getDate());

        // check onetime subscription
        this.haveActiveOneTimeSubscription = await this.subscriptionServiceProxy
            .haveActiveOneTimeSubscription()
            .toPromise();

        const isFormCompleted = await this.configurationService.getIsFormsCompleted().toPromise();

        // check if previous data exists
        // await this.updateAddressData();

        // Init the possible addresses for dependents
      //  await this.getPossibleAddresses();

        // Get all childrens if exists
        this.childrenList = await this._childrenInformationService
            .getAll()
            .toPromise();

        this.isUpdate = this.childrenList.length > 0 ? true : false;
       
        if (this.haveActiveOneTimeSubscription && !isFormCompleted) {
            this.isFirstTime = true;
            this.mode = QuestionMode.edit;
        }

        if (isFormCompleted) {
            this.mode = this.appSession.user?.allowFormEditAfterCompletion ? QuestionMode.edit : QuestionMode.readonly;
        }
        
        // this.hasChild
        // if (!this.isFirstTime)
        //     this.hasChild = this.childrenList.length > 0 && this.childrenList[0].age > 0;
        // console.log('Children Has Child', this.hasChild);
        
        //if (!this.isFirstTime){
        if (this.childrenList.length > 0){
            this.hasChild = true;
        }else{
            this.hasChild = false;
        }
        //}

        await this.getPossibleAddresses();
        this.initForm();        
    }

    async getPossibleAddresses() {
        this.busy.emit(true);
        this.possibleAddresses = [];
    
        try {
            // Load user data, respondent info and address in parallel
            const [myData, respondent, address] = await Promise.all([
                this._generalInformationService.get().toPromise(),
                this._spouseInformationService.get().toPromise(),
                this._addressInformationService.get().toPromise()
            ]);
    
            // Add current user's address
            if (address?.userId) {
                this.possibleAddresses.push({
                    from: `${myData.firstName} ${myData.middleName} ${myData.lastName}`,
                    address: address.currentAddress
                });
            }
    
            // Add respondent's address
            if (respondent?.userId) {
                this.possibleAddresses.push({
                    from: respondent.spouseName,
                    address: respondent.currentAddress
                });
            }
    
            // Remove duplicates by name (case-insensitive)
            const seen = new Set();
            this.possibleAddresses = this.possibleAddresses.filter(item => {
                const fromLowerCase = item.from.toLowerCase();
                const duplicate = seen.has(fromLowerCase);
                seen.add(fromLowerCase);
                return !duplicate;
            });
    
        } catch (error) {
            console.error('Error loading possible addresses:', error);
        } finally {
            // Always turn off loading indicator
            this.busy.emit(false);
        }
    }
    

    // async updateAddressData() {
    //     let addressData: AddressInformationDto = await this.addressInformationService
    //         .getByUserId(this.appSession.userId)
    //         .toPromise();
    //     this.applicantAddress = addressData.currentAddress;
    //
    //     let currentSpouseData: SpouseInformationDto = await this.spouseInformationService
    //         .get()
    //         .toPromise();
    //     this.currentSpouseAddress = currentSpouseData.currentAddress;
    // }

    initForm(data?: ChildrenInformationDto) {
        this.busy.emit(true);
        this.isEmployed = undefined;
        this.form = new FormGroup({            
            firstName: new FormControl<string>({
                value: data ? data.firstName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            middleName: new FormControl<string>({
                value: data ? data.middleName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            lastName: new FormControl<string>({
                value: data ? data.lastName : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            dateOfBirth: new FormControl<Dayjs>({
                value: data ? data.dateOfBirth : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            age: new FormControl<string>({
                value: data ? data.age : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1), Validators.min(0)]),
            grade: new FormControl<string>({
                value: data ? data.grade : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            school: new FormControl<string>({
                value: data ? data.school : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            liveWithParent: new FormControl<string>({
                value: data ? data.liveWithParent : 'Other',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            residence: new FormControl<string>({
                value: data ? data.residence : '',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.required, Validators.minLength(1)]),
            selectResidence: new FormControl<string>({
                value: 'Other',
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            isEmployed: new FormControl<boolean>({
                value: data ? data.isEmployed : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }),
            income: new FormControl<number>({
                value: (data && data.income) ? data.income : undefined,
                disabled: !this.isFirstTime || this.mode == QuestionMode.readonly
            }, [Validators.min(0)])
        });
        if (data != undefined){
            if (data.isEmployed){
                this.isEmployed = true;
            }
        }

        this.busy.emit(false);
    }

    async captureAction(action: FooterActionType) {
        switch (action) {
            case FooterActionType.Next: {
                await this.doNext();
                break;
            }
            case FooterActionType.Previous: {
                await this.doPrevious();
                break;
            }
        }
    }

    // private async doSaveAndExit() {
    //     console.log('Children information', 'Save and Exit');
    // }

    private async doNext() {
        console.log('Children information', 'Next');
        if (this.isFirstTime) {
            const result = await this.save();
            console.log('CHILD SAVE RESULT', result);
            if (result) {
                await this.ngOnInit()
            } else return;
        }
        // Tell parent to go next!
        this.action.emit(StepAction.Next);
    }

    private async doPrevious() {
        this.action.emit(StepAction.Previous);
    }

    private async save() {
        this.busy.emit(true);

        if (this.childrenList.length == 0) {
            this.childrenList.push(new ChildrenInformationDto({
                age: "",
                dateOfBirth: undefined,
                fullName: "",
                firstName: "",
                middleName: "",
                lastName: "",
                grade: "",
                id: 0,
                liveWithParent: "",
                residence: "",
                school: "",
                userId: this.appSession.userId,
                income: 0,
                isEmployed: false
            }));            
        }
        abp.notify.success(this.l('SavedSuccessfully'));
        this.busy.emit(false);
        return (this.isUpdate ? await this._childrenInformationService.update(this.childrenList).toPromise() : await this._childrenInformationService.create(this.childrenList).toPromise());
    }

    addChild() {
        if (this.form.valid) {
            const newChild = new ChildrenInformationDto({
                fullName: "",
                firstName: (this.form.value.firstName as string),
                middleName: (this.form.value.middleName as string),
                lastName: (this.form.value.lastName as string),
                dateOfBirth: (this.form.value.dateOfBirth as Dayjs),
                age: (this.form.value.age as string),
                grade: (this.form.value.grade as string),
                school: (this.form.value.school as string),
                liveWithParent: (this.form.value.liveWithParent as string),
                residence: (this.form.value.residence as string),
                isEmployed: (this.form.value.isEmployed as boolean),
                income: (this.form.value.income as number),
                userId: this.appSession.userId,
                id: -1
            });
            if (this.childSelected == undefined) {
                this.childrenList.push(newChild);
            } else {
                newChild.id = this.childrenList[this.childSelected].id;
                newChild.userId = this.childrenList[this.childSelected].userId;
                this.childrenList[this.childSelected] = newChild;
            }
            this.initForm();
            this.childSelected = undefined;
        }
    }

    async refreshList() {
        this.childrenList = await this._childrenInformationService.getAll().toPromise();
    }

    captureItemAction(itemAction: ItemChildAction) {
        switch (itemAction.actionType) {
            case ActionType.select:
                this.childSelected = this.childrenList.indexOf(itemAction.data);
                this.initForm(itemAction.data);
                // itemAction.data.married ? this.initYesFrom(itemAction.data) : this.initNoForm(itemAction.data);
                break;
            case ActionType.delete:
                this.childrenList.splice(this.childrenList.indexOf(itemAction.data), 1);
                break;
        }
    }

    setAddress(value: string) {
        this.form.patchValue({
            residence: value
        })
    }

    setAge() {
        let birthDate = this.form.value.dateOfBirth as Dayjs;
        let ageNumber: number = birthDate.diff(Date.now(), "years", false) * -1;
        let age = ageNumber.toString() + ' years';

        if (ageNumber == 0){
            ageNumber = birthDate.diff(Date.now(), "month", false) * -1;
            age = ageNumber.toString() + ' months';
        }

        this.form.patchValue({
            age
        });
    }

    toggleIncome(value: boolean) {
        this.isEmployed = value;
    }
}

export interface PossibleAddress {
    from: string;
    address: string;
}
