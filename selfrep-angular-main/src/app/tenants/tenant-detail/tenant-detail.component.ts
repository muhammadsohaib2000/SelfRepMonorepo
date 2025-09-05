import { AfterContentInit, Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { ControlInfo, _Mode, _Type, _Utils, _Validators } from '@shared/components/form-control/form-control.component';
import { CreateTenantDto, EmailVerificationModel, TenantDto, TenantServiceProxy, TokenAuthServiceProxy, UserDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-tenant-detail',
    templateUrl: './tenant-detail.component.html',
    styleUrls: ['./tenant-detail.component.scss']
})
export class TenantDetailComponent extends AppComponentBase implements OnInit, AfterContentInit, OnDestroy {
    debug: boolean = false;
    // definition
    //TODO: Check validators
    formDefinition = [
        {
            class: 'col-md-6',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'tenancyName', display: this.l('TenancyName'), tabindex: '1', value: '',
                    validation: [Validators.required, Validators.minLength(2), Validators.maxLength(32)],
                    autocomplete: "new-password"
                })]
        },
        {
            class: 'col-md-6',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'name', display: this.l('Name'), tabindex: '2', value: '',
                    validation: [Validators.required, Validators.minLength(2), Validators.maxLength(32)],
                    autocomplete: "new-password"
                })]
        },
        {
            class: 'col-md-12',
            controls: [
                new ControlInfo({
                    mode: _Mode.create, type: _Type.email, name: 'adminEmailAddress', display: this.l('AdminEmailAddress'), tabindex: '4', value: '',
                    validation: [Validators.required, Validators.email, Validators.maxLength(254)],
                    autocomplete: "new-password"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.checkbox, name: 'isActive', display: this.l('IsActive'), tabindex: '5', value: false
                })]
        }
    ];
    // members
    formGroup: FormGroup = new FormGroup({});
    id: number;
    mode: _Mode = undefined;
    title: string;
    tab1_label: string;
    activeUserId: number;
    model: CreateTenantDto | TenantDto = undefined;
    errors: any;
    busy: boolean = false;
    subscriptions: Subscription[] = [];
    saving = false;
    tenant: TenantDto = new TenantDto();
    createTenant: CreateTenantDto = new CreateTenantDto();

    // constructor
    constructor(
        injector: Injector,
        public _userService: UserServiceProxy,
        private _activateRoute: ActivatedRoute,
        public _authService: TokenAuthServiceProxy,
        private _router: Router,
        private _tenantService: TenantServiceProxy,
    ) {
        super(injector);
    }
    // hooks
    ngOnInit(): void {
        this.initialize();
        if (this.mode === _Mode.edit) {
            let subscription1 = this._tenantService
                .get(this.id)
                .subscribe((result: TenantDto) => {
                    this.tenant = result;
                });
            this.subscriptions.push(subscription1);
        } else {
            this.createTenant.isActive = true;
        }
    }
    ngAfterContentInit(): void {
        this.loadDataModel();
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    // methods
    addControlByMode(info: ControlInfo): boolean {
        return info.mode === _Mode.any || info.mode === this.mode;
    }
    buildFormGroup(): void {
        Object.values(this.formDefinition).forEach((column) => {
            Object.values(column.controls).forEach((info) => {
                if (this.addControlByMode(info)) {
                    _Utils.formGroupAddControls(this.formGroup, info);
                }
            });
        });
    }
    initialize(): void {
        // route
        this.id = Number(this._activateRoute.snapshot.paramMap.get('id'));
        // async? TODO: evaluate flag to handle initial async load complete. (like dropdowns)
        // sync
        this.mode = this.id > 0 ? _Mode.edit : _Mode.create;
        this.title = this.l(this.mode === _Mode.edit ? "EditTenant" : "CreateNewTenant");
        this.tab1_label = this.l('TenantDetails');
        this.activeUserId = this.appSession.userId;
        this.buildFormGroup();
        let subscription = this.formGroup.valueChanges.subscribe(changes => {
            this.errors = _Validators.getFormValidationErrors(this.formGroup);
        })
        this.subscriptions.push(subscription);
    }
    getSafeName(name: string): string {
        return name.includes(' ') ? name.replace(' ', '_') : name.replace('_', ' ');
    }
    dataBinding(): void {
        this.formGroup.patchValue(this.model);
    }
    loadDataModel(): void {
        if (this.mode === _Mode.edit) {
            this.model = new TenantDto();
            this.busy = true;
            let subscription = this._tenantService.get(this.id).subscribe(result => {
                this.model = result;
                this.dataBinding();
                this.busy = false;
            });
            this.subscriptions.push(subscription);
        } else {
            this.model = new CreateTenantDto();
            this.model.isActive = true;
            this.dataBinding();
        }
    }
    save($event: any): void {
        this.mode === _Mode.edit ? this.edit() : this.create();
    }
    edit(): void {
        this.saving = true;
        this.busy = true;
        this.model = TenantDto.fromJS(this.formGroup.value);
        this.model.id = this.id;
        let subscription3 = this._tenantService
            .update(this.model)
            .pipe(
                finalize(() => {
                    this.busy = false;
                    this.saving = false;
                })
            )
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
            });
        this.subscriptions.push(subscription3);
    }
    create(): void {
        //
        this.busy = true;
        this.saving = true;
        this.model  =  CreateTenantDto.fromJS(this.formGroup.value);
        let subscription2 = this._tenantService
            .create(this.model).pipe(
                finalize(() => {
                    this.busy = false;
                })
            ).subscribe((tenantDto: TenantDto) => {
                this.notify.info(this.l('SavedSuccessfully'));
                if (tenantDto) {
                    let subscription3 = this._userService.getById(tenantDto.id, tenantDto.adminUserId).subscribe((userDto: UserDto) => {
                        if (userDto) {
                            this.sendVerificationEmail(userDto);
                        }
                    });
                    this.subscriptions.push(subscription3);
                }
            });
        this.subscriptions.push(subscription2);
    }
    sendVerificationEmail(userDto: UserDto) {
        let subscription3 = this._authService.sendEmailConfirmationWithSetPassword(new EmailVerificationModel({ userId: userDto.id }))
            .pipe(
                finalize(() => {
                })
            )
            .subscribe(() => {
                this.notify.info(this.l('SentAccountVerification', userDto.emailAddress));
                this.saving = false;
                this.close();
            });
        this.subscriptions.push(subscription3);
    }
    refresh(): void {
        window.location.reload();
    }
    close(): void {
        let route = 'app/tenants'
        this._router.navigate([route]);
    }
}
