import {Component, Input, OnInit} from '@angular/core';
import {
    AddressInformationDto,
    AddressInformationServiceProxy,
    ChildrenInformationDto,
    ChildrenInformationServiceProxy,
    EmploymentInformationDto,
    EmploymentInformationServiceProxy,
    ExSpouseInformationDto,
    ExSpouseInformationServiceProxy,
    GeneralInformationDto,
    GeneralInformationServiceProxy,
    PreviousCourtInformationDto,
    PreviousCourtInformationServiceProxy,
    SpouseInformationDto,
    SpouseInformationServiceProxy,
    UserDto
} from "../../../shared/service-proxies/service-proxies";

@Component({
    selector: 'app-form-details',
    templateUrl: './form-details.component.html',
    styleUrls: ['./form-details.component.less']
})
export class FormDetailsComponent implements OnInit {

    @Input() suGeneralInfo: GeneralInformationDto;
    @Input() suAddressInfo: AddressInformationDto;
    @Input() suExSpouseInfo: ExSpouseInformationDto[] = [];
    @Input() suRespondentInfo: SpouseInformationDto;
    @Input() suChildrenInfo: ChildrenInformationDto[] = [];
    @Input() suEmploymentInfo: EmploymentInformationDto;
    @Input() suRespondentEmploymentInfo: EmploymentInformationDto;
    @Input() suPreviousInfo: PreviousCourtInformationDto;

    constructor(
        private readonly _generalInfoService: GeneralInformationServiceProxy,
        private readonly _addressInfoService: AddressInformationServiceProxy,
        private readonly _exSpouseInfoService: ExSpouseInformationServiceProxy,
        private readonly _respondentService: SpouseInformationServiceProxy,
        private readonly _employmentService: EmploymentInformationServiceProxy,
        private readonly _childrenService: ChildrenInformationServiceProxy,
        private readonly _previousService: PreviousCourtInformationServiceProxy
    ) {
    }

    ngOnInit(): void {
        console.log(this.suGeneralInfo);
        console.log(this.suAddressInfo);
        console.log(this.suExSpouseInfo);
        console.log(this.suRespondentInfo);
        console.log(this.suChildrenInfo);
        console.log(this.suEmploymentInfo);
        console.log(this.suRespondentEmploymentInfo);
        console.log(this.suPreviousInfo);
    }

}
