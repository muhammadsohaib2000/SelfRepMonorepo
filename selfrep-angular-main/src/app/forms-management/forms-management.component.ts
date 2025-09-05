import {Component, Injector, OnInit} from '@angular/core';
import {AppComponentBase} from "../../shared/app-component-base";
import {
    AddressInformationDto,
    AddressInformationServiceProxy,
    ChildrenInformationDto,
    ChildrenInformationServiceProxy,
    EmpInfoType,
    EmploymentInformationDto,
    EmploymentInformationServiceProxy,
    ExSpouseInformationDto,
    ExSpouseInformationServiceProxy, FormStatus,
    GeneralInformationDto,
    GeneralInformationServiceProxy,
    PreviousCourtInformationDto,
    PreviousCourtInformationServiceProxy, QuestionControlServiceProxy,
    SpouseInformationDto,
    SpouseInformationServiceProxy,
    UserDto,
    UserServiceProxy
} from "../../shared/service-proxies/service-proxies";

@Component({
    selector: 'app-forms-management',
    templateUrl: './forms-management.component.html',
    styleUrls: ['./forms-management.component.less']
})
export class FormsManagementComponent extends AppComponentBase implements OnInit {

    userList: UserDto[] = [];
    filteredUsers: UserDto[] = [];
    selectedUser: UserDto;
    selectedUserIndex = -1;

    keyword = '';
    formStatus: FormStatus = undefined;
    suGeneralInfo: GeneralInformationDto;
    suAddressInfo: AddressInformationDto;
    suExSpouseInfo: ExSpouseInformationDto[] = [];
    suRespondentInfo: SpouseInformationDto;
    suChildrenInfo: ChildrenInformationDto[] = [];
    suEmploymentInfo: EmploymentInformationDto;
    suRespondentEmploymentInfo: EmploymentInformationDto;
    suPreviousInfo: PreviousCourtInformationDto;

    constructor(
        injector: Injector,
        private readonly _userService: UserServiceProxy,
        private readonly _generalInfoService: GeneralInformationServiceProxy,
        private readonly _addressInfoService: AddressInformationServiceProxy,
        private readonly _exSpouseInfoService: ExSpouseInformationServiceProxy,
        private readonly _respondentService: SpouseInformationServiceProxy,
        private readonly _employmentService: EmploymentInformationServiceProxy,
        private readonly _childrenService: ChildrenInformationServiceProxy,
        private readonly _previousService: PreviousCourtInformationServiceProxy,
        private readonly _questionControl: QuestionControlServiceProxy
    ) {
        super(injector);
    }

    get FormStatusEmpty() {
        return FormStatus._0
    }

    get FormStatusInProgress() {
        return FormStatus._1
    }

    get FormStatusCompleted() {
        return FormStatus._2
    }

    get FormStatusError() {
        return FormStatus._3
    }

    async ngOnInit() {
        this.userList = (await this._userService.getEveryNonAdminUser().toPromise())
        this.applyFilter();
    }

    applyFilter() {
        this.filteredUsers = this.userList.filter(u => u.fullName.toLowerCase().includes(this.keyword.toLowerCase()));
        this.applySorting();
    }

    applySorting() {
        this.userList = this.userList.sort((a, b) => a.surname.localeCompare(b.surname))
    }

    async selectUser(input: UserDto) {
        this.formStatus = undefined;
        this.selectedUserIndex = this.filteredUsers.indexOf(input);
        this.selectedUser = input;

        this.formStatus = await this._questionControl.getUserFormStatus(input.id).toPromise();

        if (this.formStatus === FormStatus._1 || this.formStatus === FormStatus._2) {
            this.suGeneralInfo = await this._generalInfoService.getByUserId(this.selectedUser.id).toPromise();
            this.suAddressInfo = await this._addressInfoService.getByUserId(this.selectedUser.id).toPromise();
            this.suExSpouseInfo = await this._exSpouseInfoService.getByUserId(this.selectedUser.id).toPromise();
            this.suRespondentInfo = await this._respondentService.getByUserId(this.selectedUser.id).toPromise();
            this.suChildrenInfo = await this._childrenService.getByUserId(this.selectedUser.id).toPromise();
            //this.suChildrenInfo = this.suChildrenInfo.filter(c => c.age > 0 && c.age < 100);
            this.suEmploymentInfo = await this._employmentService.getByUserId(this.selectedUser.id, EmpInfoType._0).toPromise();
            this.suRespondentEmploymentInfo = await this._employmentService.getByUserId(this.selectedUser.id, EmpInfoType._1).toPromise();
            this.suPreviousInfo = await this._previousService.getByUserId(this.selectedUser.id).toPromise();
        }

        console.log(this.formStatus);
    }
}

export enum UserFormStatus {
    New, InProgress, Completed
}
