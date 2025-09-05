import { Component, Injector, NgZone, OnDestroy, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatSlideToggleChange } from '@angular/material/slide-toggle';
import { ImageCropperDialogComponent } from '@app/settings/image-cropper/image-cropper-dialog.component';
import { SettingsComponent } from '@app/settings/settings.component';
import * as dayjs from '@node_modules/dayjs';
import { Dayjs } from '@node_modules/dayjs';
import { AppComponentBase } from '@shared/app-component-base';
import { ChangeLogoImageInput, ChangeLogoInput, ChangeShowTentantInput, ChangeSocialMediaAuthInput, ChangeUiThemeInput, ConfigurationServiceProxy, GlobalSettingsInput, TokenAuthServiceProxy, TwoFactorStatusInput } from '@shared/service-proxies/service-proxies';
import * as timezone from 'dayjs/plugin/timezone';
import * as utc from 'dayjs/plugin/utc';
import { Subscription } from 'rxjs';
import { _Validators } from '../../shared/components/form-control/form-control.component';
import { CustomValidatorService } from '../../shared/components/validation/custom-validator.service';
import { environment } from './../../environments/environment';
class UiThemeInfo {
    constructor(
        public name: string,
        public cssClass: string
    ) { }
}
class Setting {
    constructor(
        public appName: string,
        public licenceType: number,
        public licenceExpiration: dayjs.Dayjs,
        public logo: string,
        public logoSmall: string,
        public logoName: string,
        public modules: string[],
        public theme: string,
        public showTentants: boolean,
        public changeLogoImage: boolean,
        public notifyBirthdayTime: string,
        public notifyToBirthday: string
    ) { }
}
@Component({
    selector: 'app-global-settings',
    templateUrl: './global-settings.component.html',
    styleUrls: ['./global-settings.component.less']
})
export class GlobalSettingsDialogComponent extends AppComponentBase implements OnInit, OnDestroy {
    subscriptions: Subscription[] = [];
    themes: UiThemeInfo[] = [
        new UiThemeInfo('Woods', 'woods'),
        new UiThemeInfo('Dark Blue', 'darkblue'),
        new UiThemeInfo('Water', 'sea'),
        new UiThemeInfo('Intrak', 'intrak'),
        new UiThemeInfo('Old', 'oldice')
    ];
    appSetting: Setting = new Setting('SelfRep Demo', 1, dayjs().add(2, 'years'), 'logo', '', 'logoName', [], 'red', true, true, '', '');
    selectedThemeCssClass = 'intrak';
    preSelectedThemeCssClass = 'intrak';
    theme: UiThemeInfo = undefined;
    imageContent = '';
    twoFactorAuth = false;
    socialMediaAuth = false;
    submitSave = true;
    isSuperAdminUser: boolean;
    canChangeShowTentant: boolean;
    canChangeLogoImage: boolean;
    isDemoHostname = false;
    isSavingSettings = false;
    timeErrors: string = '';
    maskTime: Array<string | RegExp>
    formGroupBirthday: FormGroup = new FormGroup({
        notifyBirthday: new FormControl('', CustomValidatorService.timeValidator),
        notifyToBirthday: new FormControl('')
    });
    notifyBirthdayDate: Dayjs;
    constructor(
        injector: Injector,
        private _configurationService: ConfigurationServiceProxy,
        private _tokenAuthService: TokenAuthServiceProxy,
        private _dialogRef: MatDialogRef<SettingsComponent>,
        private _dialog: MatDialog,
        private _zone: NgZone,
    ) {
        super(injector);
        // Registers dayJs plugins
        dayjs.extend(utc);
        dayjs.extend(timezone); // IMPORTANT: dependent on utc plugin  (keep call order)
        this.maskTime = [/\d/, /\d/, ':', /\d/, /\d/]
        let subscription = this.formGroupBirthday.valueChanges.subscribe(() => {
            this.timeErrors = _Validators.getFormValidationErrors(this.formGroupBirthday);
        });
        this.subscriptions.push(subscription);
    }
    ngOnInit() {
        this.selectedThemeCssClass = this.setting.get('App.UiTheme');
        this.preSelectedThemeCssClass = this.selectedThemeCssClass;
        $('body').addClass('theme-' + this.selectedThemeCssClass);
        this.isDemoHostname = environment.production;
        // app settigns
        this.appSetting.appName = this.setting.get('App.Name');
        this.appSetting.logoName = this.setting.get('App.LogoName');
        this.appSetting.logo = this.setting.get('App.Logo');
        this.appSetting.logoSmall = this.setting.get('App.LogoSmall');
        this.appSetting.showTentants = this.setting.get('App.ShowTentant').toLowerCase() === 'true';
        this.appSetting.changeLogoImage = this.setting.get('App.ChangeLogoImage').toLowerCase() === 'true';
        // jobs
        this.formGroupBirthday.get('notifyBirthday').setValue(this.setting.get('App.NotifyBirthday'));
        this.formGroupBirthday.get('notifyToBirthday').setValue(this.setting.get('App.NotifyToBirthday'));
        // other settings
        this.socialMediaAuth = this.setting.get('App.SocialMediaAuth').toLowerCase() === 'true';
        this.twoFactorAuth = this.setting.get('App.EnableTwoFactor').toLowerCase() === 'true';
        this.isSuperAdminUser = this.permission.isGranted('Func.ChangeApplicationSettings');
        this.canChangeShowTentant = this.permission.isGranted('Func.ChangeShowTentant');
        this.canChangeLogoImage = this.permission.isGranted('Func.ChangeLogoImage');
    }
    setTheme(theme: UiThemeInfo): void {
        const input = new ChangeUiThemeInput();
        input.theme = theme.cssClass;
        let subscription2 = this._configurationService.changeUiTheme(input).subscribe(() => {
            const $body = $('body');
            $('.right-sidebar .demo-choose-skin li').removeClass('active');
            $body.removeClass('theme-' + this.selectedThemeCssClass);
            $('.right-sidebar .demo-choose-skin li div.' + theme.cssClass).closest('li').addClass('active');
            $body.addClass('theme-' + theme.cssClass);
            this.selectedThemeCssClass = theme.cssClass;
        });
        this.subscriptions.push(subscription2);
    }
    save(): void {
        if (this.submitSave) {
            this.isSavingSettings = true;
            let subscription3 = this._configurationService.setSocialMediaAuthEnabled(new ChangeSocialMediaAuthInput({ isEnabled: this.socialMediaAuth })).subscribe(() => {
                let subscription4 = this._configurationService.setTwoFactorEnabledGlobally(new TwoFactorStatusInput({ active: this.twoFactorAuth })).subscribe(() => {
                    if (this.isSuperAdminUser) {
                        const input = new GlobalSettingsInput();
                        input.appName = this.appSetting.appName;
                        this.preSelectedThemeCssClass = this.selectedThemeCssClass;
                        const logoInput = new ChangeLogoInput({
                            logoContent: this.appSetting.logo,
                            logoSmall: this.appSetting.logoSmall,
                            logoName: this.appSetting.logoName
                        });
                        let subscription5 = this._configurationService.changeGlobalSettings(input).subscribe(() => {
                            let subscription6 = this._configurationService.changeLogo(logoInput).subscribe(() => {
                                if (this.canChangeShowTentant) {
                                    let subscription8 = this._configurationService.changeShowTentant(new ChangeShowTentantInput({ show: this.appSetting.showTentants })).subscribe(() => {
                                        if (this.canChangeLogoImage) {
                                            let subscription10 = this._configurationService.changeLogoImage(new ChangeLogoImageInput({ allowed: this.appSetting.changeLogoImage })).subscribe(() => {
                                                location.reload();
                                            }, (error) => { this.notify.error(error); this.isSavingSettings = false; });
                                            this.subscriptions.push(subscription10);
                                        } else {
                                            location.reload();
                                        }
                                    }, (error) => { this.notify.error(error); this.isSavingSettings = false; });
                                    this.subscriptions.push(subscription8);
                                }
                                if (this.canChangeLogoImage) {
                                    let subscription10 = this._configurationService.changeLogoImage(new ChangeLogoImageInput({ allowed: this.appSetting.changeLogoImage })).subscribe(() => {
                                        location.reload();
                                    }, (error) => { this.notify.error(error); this.isSavingSettings = false; });
                                    this.subscriptions.push(subscription10);
                                } else {
                                    location.reload();
                                }
                            });
                            this.subscriptions.push(subscription6);
                        }, (error) => { this.notify.error(error); this.isSavingSettings = false; });
                        this.subscriptions.push(subscription5);
                    } else {
                        location.reload();
                    }
                }, (error) => { this.notify.error(error); this.isSavingSettings = false; });
                this.subscriptions.push(subscription4);
            }, (error) => { this.notify.error(error); this.isSavingSettings = false; });
            this.subscriptions.push(subscription3);
        }
    }
    close(result: any): void {
        if (this.preSelectedThemeCssClass != this.selectedThemeCssClass) {
            let preTheme: UiThemeInfo = this.themes.find(({ cssClass }) => cssClass === this.preSelectedThemeCssClass)
            this.setTheme(preTheme)
        }
        this._dialogRef.close(result);
    }
    onChangeTwoFactor($event: MatSlideToggleChange): void {
        this.twoFactorAuth = $event.checked;
    }
    onChangeSocialMediaAuth($event: MatSlideToggleChange): void {
        this.socialMediaAuth = $event.checked;
    }
    changeLogo() {
        const cropperDialog = this._dialog.open(ImageCropperDialogComponent);
        this.submitSave = false;
        let subscription8 = cropperDialog.afterClosed().subscribe((result) => {
            if (result) {
                this.appSetting.logoName = result.imageName;
                this.appSetting.logo = result.croppedImage;
                this.appSetting.logoSmall = result.smallImage;
            }
            this.submitSave = true;
        });
        this.subscriptions.push(subscription8);
    }
    ngOnDestroy() {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
        if (this.preSelectedThemeCssClass != this.selectedThemeCssClass) {
            let preTheme: UiThemeInfo = this.themes.find(({ cssClass }) => cssClass === this.preSelectedThemeCssClass)
            this.setTheme(preTheme)
        }
    }
    onChangeShowTentants($event: MatSlideToggleChange): void {
        this.appSetting.showTentants = $event.checked;
    }
    onChangeLogoImage($event: MatSlideToggleChange): void {
        this.appSetting.changeLogoImage = $event.checked;
    }
}


