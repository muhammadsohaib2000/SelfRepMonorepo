import { AfterContentInit, Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { ControlInfo, _Mode, _Type, _Utils, _Validators } from '@shared/components/form-control/form-control.component';
import { AccountServiceProxy, ConfigurationServiceProxy, CreateUserDto, EmailVerificationModel, RoleDto, TokenAuthServiceProxy, UserDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import { Subscription } from 'rxjs';
import { finalize, pairwise, startWith } from 'rxjs/operators';

@Component({
    selector: 'app-user-detail',
    templateUrl: './user-detail.component.html',
    styleUrls: ['./user-detail.component.scss']
})
export class UserDetailComponent extends AppComponentBase implements OnInit, AfterContentInit, OnDestroy {
    debug: boolean = false;
    // definition
    formDefinition = [
        {
            class: 'col-md-6',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'userName', display: this.l('UserName'), tabindex: '1', value: '',
                    validation: [Validators.required, Validators.minLength(2), Validators.maxLength(32)],
                    autocomplete: "new-password"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'name', display: this.l('Name'), tabindex: '2', value: '',
                    validation: [Validators.required, Validators.minLength(2), Validators.maxLength(32)],
                    autocomplete: "new-password"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'surname', display: this.l('Surname'), tabindex: '3', value: '',
                    validation: [Validators.required, Validators.minLength(2), Validators.maxLength(32)]
                })]
        },
        {
            class: 'col-md-6',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.email, name: 'emailAddress', display: this.l('EmailAddress'), tabindex: '4', value: '',
                    validation: [Validators.required, Validators.email, Validators.maxLength(254)],
                    autocomplete: "new-password"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.checkbox, name: 'isActive', display: this.l('Active'), tabindex: '9', value: false
                })
            ]
        }
    ];
    // members
    formGroup: FormGroup = new FormGroup({
        rolesGroup: new FormGroup({})
    }, [_Validators.crossEqualValue('password', this.l('Password'), 'confirmPassword')]);
    get rolesFormGroup() {
        return this.formGroup.controls.rolesGroup as FormGroup;
    }
    id: number;
    providerId: number;
    mode: _Mode = undefined;
    title: string;
    tab1_label: string;
    tab2_label: string;
    activeUserId: number;
    model: CreateUserDto | UserDto = undefined;
    rolesData: RoleDto[] = [];
    errors: any;
    busy: boolean = false;
    subscriptions: Subscription[] = [];
    usePassword: boolean = false;
    saving = false;
    user: CreateUserDto = new CreateUserDto();
    roles: RoleDto[] = [];
    checkedRolesMap: { [key: string]: boolean } = {};
    defaultRoleCheckedStatus = false;
    passwordPattern = '(?=^.{8,}$)(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?!.*\\s)[0-9a-zA-Z!@#$%^&*()]*$';
    EditUser: UserDto = new UserDto();
    isAdmin: boolean;
    isFormCompleted: boolean = false;

    // constructor
    constructor(
        injector: Injector,
        private _activateRoute: ActivatedRoute,
        public _authService: TokenAuthServiceProxy,
        private _router: Router,
        private _userService: UserServiceProxy,
        private _accountService: AccountServiceProxy,
        private _configurationService: ConfigurationServiceProxy,

    ) {
        super(injector);
    }
    // hooks
    ngOnInit(): void {
        this.initialize();
        let subscription = this._accountService.currentIsInRole("Admin").subscribe((result) => {
            this.isAdmin = result;
        });
        this.subscriptions.push(subscription);

        if (this.mode === _Mode.create) {
            this.user.isActive = true;
            let subscription1 = this._userService.getRoles().subscribe(result => {
                this.roles = result.items;
                this.setInitialRolesStatus();
            });
            this.subscriptions.push(subscription1);
        }
        else {
            let subscription1 = this._userService.get(this.id).subscribe(result => {
                this.EditUser = result;
                let subscription2 = this._userService.getRoles().subscribe(result2 => {
                    this.roles = result2.items;                   
                    this.setInitialRolesStatus();
                });
                this.subscriptions.push(subscription2);
            });
            this.subscriptions.push(subscription1);
            this.activeUserId = this.appSession.userId;
        }
          
    }
    setInitialRolesStatus(): void {
        _.map(this.roles, item => {
            this.checkedRolesMap[item.normalizedName] = this.isRoleChecked(item.normalizedName);
        });
    }
    isRoleChecked(name: string): boolean {
        if (this.mode === _Mode.create) {
            return this.defaultRoleCheckedStatus;
        }
        else {
            return _.includes(this.user.roleNames, name);
        }
    }
    getCheckedRoles(): string[] {
        const roles: string[] = [];
        Object.keys(this.rolesFormGroup.controls).forEach((key) => {
            if (this.rolesFormGroup.get(key).value) {
                roles.push(this.getSafeName(key));
            }
        });
        return roles;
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
        // sync
        this.mode = this.id > 0 ? _Mode.edit : _Mode.create;
        this.title = this.l(this.mode === _Mode.edit ? "EditUser" : "CreateNewUser");
        this.tab1_label = this.l('UserDetails');
        this.tab2_label = this.l('UserRoles');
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
    rolesGroupPatchValue(): void {
        let subscription1 = this._userService.getRoles().subscribe(result => {
            this.rolesData = result.items;
            this.rolesData.forEach((item) => {
                const value = this.model.roleNames && this.model.roleNames.includes(item.normalizedName)
                let disabled = this.mode === _Mode.edit && (
                    (item.normalizedName === 'ADMIN' && this.isAdmin) ||
                    (item.normalizedName === 'SUPER ADMIN' && this.isAdmin) ||
                    (item.normalizedName === 'MANAGEMENTROLES' && this.isAdmin));
                this.rolesFormGroup.addControl(this.getSafeName(item.normalizedName), new FormControl({ value: value, disabled: disabled }));
            });
        });
        this.subscriptions.push(subscription1);
    }
    dataBinding(): void {
        this.formGroup.patchValue(this.model);
        this.rolesGroupPatchValue();
    }
    loadDataModel(): void {
        if (this.mode === _Mode.edit) {
            this.model = new UserDto();
            this.busy = true;
            let subscription = this._userService.get(this.id).subscribe(result => {
                this.model = result;
                this.dataBinding();
                this.busy = false;
            });
            this.subscriptions.push(subscription);
        } else {
            this.model = new CreateUserDto();
            this.model.isActive = true;
            this.dataBinding();
        }
    }

    save($event: any): void {
        this.mode === _Mode.edit ? this.edit() : this.create();
    }
    edit(): void {
        this.busy = true;
        this.model = UserDto.fromJS(this.formGroup.value);
        this.model.roleNames = this.getCheckedRoles();
        this.model.id = this.id;
        let subscription3 = this._userService
            .update(this.model)
            .pipe(
                finalize(() => {
                    this.busy = false;
                })
            )
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
            });
        this.subscriptions.push(subscription3);
    }
    create(): void {
        this.busy = true;
        this.model = CreateUserDto.fromJS(this.formGroup.value);
        this.model.roleNames = this.getCheckedRoles();
        let subscription2 = this._userService
            .create(this.model)
            .pipe(
                finalize(() => {
                    this.busy = false;
                })
            )
            .subscribe((value) => {
                this.notify.info(this.l('SavedSuccessfully') + ', ' + this.l('SendingAccountVerification', value.emailAddress));
                this.sendVerificationEmail(value.id);
                this.close();
            });
        this.subscriptions.push(subscription2);
    }
    refresh(): void {
        window.location.reload();
    }
    close(): void {
        let route = 'app/users'
        this._router.navigate([route]);
    }
    sendVerificationEmail(userId: number) {
        let subscription3 = this._authService.sendEmailConfirmationWithSetPassword(new EmailVerificationModel({ userId: userId }))
            .pipe(
                finalize(() => {
                    this.close();
                })
            )
            .subscribe(() => {
                this.notify.info(this.l('SentAccountVerification', this.user.emailAddress));
                this.saving = false;
                this.close();
            });
        this.subscriptions.push(subscription3);
    }
}
