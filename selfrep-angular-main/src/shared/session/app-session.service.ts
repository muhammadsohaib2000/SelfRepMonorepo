import {Injectable} from '@angular/core';
import {
    ApplicationInfoDto,
    GetCurrentLoginInformationsOutput,
    SessionServiceProxy,
    TenantLoginInfoDto, UserDto,
    UserLoginInfoDto,
    UserServiceProxy
} from '@shared/service-proxies/service-proxies';
import {AbpMultiTenancyService} from 'abp-ng2-module';

@Injectable()
export class AppSessionService {

    private _user: UserLoginInfoDto;
    private _tenant: TenantLoginInfoDto;
    private _application: ApplicationInfoDto;

    constructor(
        private _sessionService: SessionServiceProxy,
        private _abpMultiTenancyService: AbpMultiTenancyService,
        private _userService: UserServiceProxy) {
    }

    get application(): ApplicationInfoDto {
        return this._application;
    }

    get user(): UserLoginInfoDto {
        return this._user;
    }

    get userId(): number {
        return this.user ? this.user.id : null;
    }

    get tenant(): TenantLoginInfoDto {
        return this._tenant;
    }

    get tenantId(): number {
        return this.tenant ? this.tenant.id : null;
    }

    isAdmin(): Promise<boolean> {
        return this._userService.get(this.user.id).toPromise().then((user) => {
            return user && user.roleNames.includes('ADMIN');
        });
    }

    isAdminHost(): boolean {
        return this.userId === 1 && !(this.user.employeeId && this.user.employeeId > 0);
    }

    getShownLoginName(): string {
        const userName = this._user.userName;
        if (!this._abpMultiTenancyService.isEnabled) {
            return userName;
        }

        return (this._tenant ? this._tenant.tenancyName : '.') + '\\' + userName;
    }

    getUserFirstName() {
        return this._user.name;
    }

    getUserLastName() {
        return this._user.surname;
    }

    getUserFullName() {
        return `${this.getUserFirstName()} ${this.getUserLastName()}`
    }

    getuserFullNameFormal() {
        return `${this.getUserLastName()}, ${this.getUserFirstName()}`
    }

    getUserImage(): string {
        if (this._user.userImage != null && this._user.userImage.length > 0) {
            return this._user.userImage;
        } else {
            return 'assets/images/user.png';
        }
    }

    getUserImageFileName(): string {
        const userImageFileName = this._user.userImageFileName;
        return userImageFileName;
    }

    init(): Promise<boolean> {
        return new Promise<boolean>((resolve, reject) => {
            this._sessionService.getCurrentLoginInformations().toPromise().then((result: GetCurrentLoginInformationsOutput) => {
                this._application = result.application;
                this._user = result.user;
                this._tenant = result.tenant;

                resolve(true);
            }, (err) => {
                reject(err);
            });
        });
    }

    changeTenantIfNeeded(tenantId?: number): boolean {
        if (this.isCurrentTenant(tenantId)) {
            return false;
        }

        abp.multiTenancy.setTenantIdCookie(tenantId);
        location.reload();
        return true;
    }

    private isCurrentTenant(tenantId?: number) {
        if (!tenantId && this.tenant) {
            return false;
        } else if (tenantId && (!this.tenant || this.tenant.id !== tenantId)) {
            return false;
        }

        return true;
    }
}
