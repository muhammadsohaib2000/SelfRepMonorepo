import { AfterContentInit, Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { ControlInfo, _Mode, _Type, _Utils, _Validators } from '@shared/components/form-control/form-control.component';
import { AccountServiceProxy, CreateRoleDto, GetRoleForEditOutput, PermissionDto, PermissionDtoListResultDto, RoleDto, RoleServiceProxy, TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppSessionService } from '@shared/session/app-session.service';
import { environment } from 'environments/environment';
import * as _ from 'lodash';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-role-detail',
    templateUrl: './role-detail.component.html',
    styleUrls: ['./role-detail.component.scss']
})
export class RoleDetailComponent extends AppComponentBase implements OnInit, AfterContentInit, OnDestroy {
    debug: boolean = false;
    // definition
    formDefinition = [
        {
            class: 'col-md-12',
            controls: [
                new ControlInfo({
                    mode: _Mode.create, type: _Type.text, name: 'name', display: this.l('Name'), tabindex: '1', value: '',
                    validation: [Validators.required, Validators.minLength(2), Validators.maxLength(32)],
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'displayName', display: this.l('DisplayName'), tabindex: '2', value: '',
                    validation: [Validators.required, Validators.minLength(2), Validators.maxLength(32)]
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'description', display: this.l('RoleDescription'), tabindex: '3', value: '',
                    validation: [Validators.minLength(2), Validators.maxLength(256)]
                })]
        }
    ];
    // members
    formGroup: FormGroup = new FormGroup({
        permissionsGroup: new FormGroup({})
    });
    get permissionsFormGroup() {
        return this.formGroup.controls.permissionsGroup as FormGroup;
    }
    id: number;
    mode: _Mode = undefined;
    title: string;
    tab1_label: string;
    tab2_label: string;
    activeUserId: number;
    model: any = undefined;
    permissionsData: PermissionDto[] = [];
    errors: any;
    busy: boolean = false;
    subscriptions: Subscription[] = [];
    saving = false;
    role: RoleDto = new RoleDto();
    permissions: PermissionDto[] = [];
    grantedPermissionNames: string[] = [];
    checkedPermissionsMap: { [key: string]: boolean } = {};
    isDemoHostname = false;
    componentsCodeTypeDemo = ['Pages.Payment', 'Pages.BusinessAI', 'Pages.BusinessAI.Finance'];
    hideForUser = ['Pages.Tenants', 'Func.ChangeLogoImage'];
    isHost: boolean = false;
    isAdmin: boolean = false;
    defaultPermissionCheckedStatus = false;

    // constructor
    constructor(
        injector: Injector,
        private _activateRoute: ActivatedRoute,
        public _authService: TokenAuthServiceProxy,
        private _router: Router,
        private _roleService: RoleServiceProxy,
        private _sessionService: AppSessionService,
        private _accountService: AccountServiceProxy,
    ) {
        super(injector);
    }
    // hooks
    ngOnInit(): void {
        this.initialize();
        if (this.mode === _Mode.edit) {
            this.isHost = !this._sessionService.tenant ? true : false;
            let subscription = this._accountService.currentIsInRole("Admin").subscribe((result) => {
                this.isAdmin = result;
            });
            this.subscriptions.push(subscription);
            this.isDemoHostname = environment.production;
            let subscription1 = this._roleService
                .getRoleForEdit(this.id)
                .subscribe((result: GetRoleForEditOutput) => {
                    this.role.init(result.role);
                    _.map(result.permissions, item => {
                        if (this.isDemoHostname || (!this.isDemoHostname && !this.isComponentsCodeTypeDemo(item.name))) {
                            const permission = new PermissionDto();
                            permission.init(item);
                            if (!this.isPermissionHide(item.name)) {
                                this.permissions.push(permission);
                            }
                        }
                    });
                    this.grantedPermissionNames = result.grantedPermissionNames;
                    this.setInitialPermissionsStatus();
                    if (!this.permission.isGranted('Func.ChangeApplicationSettings')) {
                        this.permissions = this.permissions.filter(i => i.name != "Pages.GlobalSettings");
                        this.permissions = this.permissions.filter(i => i.name != "Func.ChangeApplicationSettings");
                    }
                });
            this.subscriptions.push(subscription1);
        } else {
            this.isHost = !this._sessionService.tenant ? true : false;
            let subscription = this._accountService.currentIsInRole("Admin").subscribe((result) => {
                this.isAdmin = result;
            });
            this.subscriptions.push(subscription);
            this.isDemoHostname = environment.production;
            let subscription1 = this._roleService
                .getAllPermissions()
                .subscribe((result: PermissionDtoListResultDto) => {
                    _.map(result.items, item => {
                        if (this.isDemoHostname || (!this.isDemoHostname && !this.isComponentsCodeTypeDemo(item.name))) {
                            const permission = new PermissionDto();
                            permission.init(item);
                            if (!this.isPermissionHide(item.name)) {
                                this.permissions.push(permission);
                            }
                        }
                    });
                    this.setInitialPermissionsStatus();
                });
            this.subscriptions.push(subscription1);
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
        // sync
        this.mode = this.id > 0 ? _Mode.edit : _Mode.create;
        this.title = this.l(this.mode === _Mode.edit ? "EditRole" : "CreateNewRole");
        this.tab1_label = this.l('RoleDetails');
        this.tab2_label = this.l('RolePermissions');
        this.activeUserId = this.appSession.userId;
        this.buildFormGroup();
        let subscription = this.formGroup.valueChanges.subscribe(changes => {
            this.errors = _Validators.getFormValidationErrors(this.formGroup);
        })
        this.subscriptions.push(subscription);
    }
    setInitialPermissionsStatus(): void {
        _.map(this.permissions, item => {
            this.checkedPermissionsMap[item.name] = this.isPermissionChecked(
                item.name
            );
        });
    }
    isPermissionChecked(permissionName: string): boolean {
        if (this.mode === _Mode.edit) {
            return _.includes(this.grantedPermissionNames, permissionName);
        } else {
            if (permissionName === 'Pages.Settings') {
                return true;
            }
            return this.defaultPermissionCheckedStatus;
        }
    }
    isPermissionHide(permissionName: string): boolean {
        return this.hideForUser.includes(permissionName) && !this.isAdmin;
    }
    getSafeName(name: string): string {
        return name.includes(' ') ? name.replace(' ', '_') : name.replace('_', ' ');
    }
    permissionsGroupPatchValue(): void {
        let subscription = this._roleService.getAllPermissions().subscribe(result => {
            this.permissionsData = result.items;
            this.permissionsData.forEach((item) => {
                const value = this.model.grantedPermissions && this.model.grantedPermissions.includes(item.name)
                this.permissionsFormGroup.addControl(this.getSafeName(item.name), new FormControl(value));
            });
        });
        this.subscriptions.push(subscription);
    }
    dataBinding(): void {
        this.formGroup.patchValue(this.model);
        this.permissionsGroupPatchValue();
    }
    loadDataModel(): void {
        if (this.mode === _Mode.edit) {
            this.model = new RoleDto();
            this.busy = true;
            let subscription = this._roleService.get(this.id).subscribe(result => {
                this.model = result;
                this.dataBinding();
                this.busy = false;
            });
            this.subscriptions.push(subscription);
        } else {
            this.model = new CreateRoleDto();
            this.dataBinding();
        }
    }
    getCheckedPermissions(): string[] {
        const permissions: string[] = [];
        Object.keys(this.permissionsFormGroup.controls).forEach((key) => {
            if (this.permissionsFormGroup.controls[key].value) {
                permissions.push(this.getSafeName(key));
            }
        });
        return permissions;
    }
    save($event: any): void {
        this.mode === _Mode.edit ? this.edit() : this.create();
    }
    edit(): void {
        this.busy = true;
        let newModel = RoleDto.fromJS(this.formGroup.value);
        this.model.displayName = newModel.displayName;
        this.model.description = newModel.description;
        this.model.grantedPermissions = this.getCheckedPermissions();
        this.model.id = this.id;
        let subscription3 = this._roleService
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
        this.model = CreateRoleDto.fromJS(this.formGroup.value);
        this.model.grantedPermissions = this.getCheckedPermissions();
        let subscription2 = this._roleService
            .create(this.model)
            .pipe(
                finalize(() => {
                    this.busy = false;
                })
            )
            .subscribe((value) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
            });
        this.subscriptions.push(subscription2);
    }
    refresh(): void {
        window.location.reload();
    }
    close(): void {
        let route = 'app/roles'
        this._router.navigate([route]);
    }
    isComponentsCodeTypeDemo(componentCode: string): boolean {
        return this.componentsCodeTypeDemo.findIndex(componentDemo => componentDemo === componentCode) >= 0;
    }
}
