import { Component, Inject, Injector, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { API_BASE_URL, DocumentDto, GeneralInformationDto, GeneralInformationServiceProxy, LawyerDto, LawyerDtoPagedResultDto, LawyerServiceProxy, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { LawyersFormComponent } from './lawyers-form/lawyers-form.component';
import { AppConsts, ProvinceOrState } from '@shared/AppConsts';
import { BreakpointObserver } from '@angular/cdk/layout';

class PagedLawyerRequestDto extends PagedRequestDto {
    profession: string;
    country: string;
    state: string;
    keyword: string;
    sortField: string;
    userId: number;
    descending: boolean;
}

@Component({
    templateUrl: './lawyers.component.html',
    styleUrls: ['./lawyers.component.less']
})
export class LawyersComponent extends PagedListingComponentBase<LawyerDto> implements OnDestroy {

    lawyers: LawyerDto[] = [];
    keyword = '';
    userId: number;
    subscriptions: Subscription[] = [];
    docUrl: string;
    private baseURL: string;
    isAdmin: boolean = false;
    country: string = '';
    state: string = '';
    countryProvinces: ProvinceOrState[] = [];
    supportedCountries = [...AppConsts.supportedCountries];
    professions = [
        { label: 'All', value: ''},
        { label: 'Lawyers', value: 'Lawyers'},
        { label: 'Mortgage', value: 'Mortgage'},
        { label: 'Brokers', value: 'Brokers'},
        { label: 'Accountants', value: 'Accountants'},
        { label: 'Other', value: 'Other'}
    ];
    profession: string = '';
    isScreenMdOrLarger = false;

    constructor(
        injector: Injector,
        private _lawyerService: LawyerServiceProxy,
        private _dialog: MatDialog,
        private _generalInformationServiceProxy: GeneralInformationServiceProxy,
        private breakpointObserver: BreakpointObserver,
        private _userService: UserServiceProxy, @Inject(API_BASE_URL) baseUrl?: string,
        ) {
        super(injector);
        this.baseURL = baseUrl;
        this.breakpointObserver.observe([
            '(min-width: 768px)'
          ]).subscribe(result => {
            this.isScreenMdOrLarger = result.matches;
          });
    }

    ngOnInit(): void {
        this.userId = this.appSession.user.id;
        this.initIsAdmin();
        this.initCountryState();
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    initCountryState() {
        this.supportedCountries.unshift({
            code: '',
            name: 'All'
        });
        if (!this.isAdmin) {
            const generalInformationSubscription = this._generalInformationServiceProxy.getByUserId(this.userId).subscribe((result: GeneralInformationDto) => {
                this.country = result.countryOfResidence ?? '';
                this.loadProvinces({value:this.country});
                this.state = result.provinceOrStateOfResidence ?? '';
                this.refresh();
            })
            this.subscriptions.push(generalInformationSubscription);
        } else {
            this.country = '';
            this.state = '';
            this.refresh();
        }
    }

    loadProvinces(selection) {
        this.countryProvinces = [];
        const allElement = {
            code: '',
            name: 'All'
        };
        switch (selection.value) {
            case 'CA': {
                this.countryProvinces = [...AppConsts.canadaProvinces];
                break;
            }
            case 'US': {
                this.countryProvinces = [...AppConsts.unitedStatesProvinces];
                break;
            }
        }
        this.countryProvinces.unshift(allElement);
        this.state = ''; 
    }

    add(): void {
        this.showCreateOrEditDialog();
    }

    edit(document: DocumentDto): void {
        this.showCreateOrEditDialog(document.id);
    }

    initIsAdmin() {
        let subscriptionAdmin = this._userService
            .getRolesNameByUserId(this.userId)
            .subscribe((roles) => {
                this.isAdmin = roles.some(role => 
                    role.match('Super Admin') || role.match('Admin')
                );
        });

        this.subscriptions.push(subscriptionAdmin);
    }

    protected list(request: PagedLawyerRequestDto, pageNumber: number, finishedCallback: Function): void {
        request.profession = this.profession;
        request.country = this.country;
        request.state = this.state;
        request.keyword = this.keyword;
        request.userId = this.userId;
        request.sortField = this.sortField;
        request.descending = this.descending;

        let subscription1 = this._lawyerService
            .getAll(
                request.profession,
                request.country,
                request.state,
                request.keyword,
                request.sortField,
                request.descending,
                request.skipCount,
                request.maxResultCount
            )
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: LawyerDtoPagedResultDto) => {
                this.lawyers = result.items;
                this.totalItems = result.totalCount;
                this.showPaging(result, pageNumber);
            });
        this.subscriptions.push(subscription1);
    }

    protected delete(entity: LawyerDto): void {
        abp.message.confirm(
            this.l('LawyerDeleteWarningMessage', entity.name),
            ' ',
            (result: boolean) => {
                if (result) {
                    let subscription2 = this._lawyerService.delete(entity.id).subscribe(() => {
                        abp.notify.success(this.l('SuccessfullyDeleted'));
                        this.refresh();
                    });
                    this.subscriptions.push(subscription2);
                }
            }
        );
    }

    private showCreateOrEditDialog(id?: number): void {
        let createOrEditDocumentDialog;

        let dialogConfig = {
            panelClass: 'container',
            maxWidth: window.innerWidth < 768 ? '99vw' : '65vw',
            minHeight: '30vh',
            maxHeight: '95vh',
            position: {
                top: '5vh'
            },
            data: id,
            disableClose: true,
            hasBackdrop: true,
        };
        createOrEditDocumentDialog = this._dialog.open(LawyersFormComponent, dialogConfig);
        let subscription4 = createOrEditDocumentDialog.afterClosed().subscribe(result => {
            if (result) {
                this.refresh();
            }
        });
        this.subscriptions.push(subscription4);
    }

    showCountryName (code: string) {
        const country = AppConsts.supportedCountries.find(c => c.code == code);
        if (country != null && country != undefined) {
            return country.name
        } else {
            return '';
        }
    }
    
    showStateName(code: string) {
        let state = AppConsts.canadaProvinces.find(c => c.code == code);
        if (state == null || state == undefined) {
            state = AppConsts.unitedStatesProvinces.find(c => c.code == code);
        }

        if (state != null && state != undefined) {
            return state.name
        } else {
            return '';
        }
    }

    clearFilters(): void {
        this.keyword = '';
        this.pageNumber = 1;
        this.getDataPage(this.pageNumber);
    }

    shouldApplySpacer(): boolean {
        return this.isAdmin || this.isScreenMdOrLarger;
    }
}
