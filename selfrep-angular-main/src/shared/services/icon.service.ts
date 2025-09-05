import { Injectable } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MatIconRegistry } from '@angular/material/icon';
import { KeyValue } from '@angular/common';
@Injectable({
    providedIn: 'root'
})
export class IconService {
    iconsPath: string = '../../assets/svg/icons';
    icons: KeyValue<string, string>[] = [
        { key: 'account_settings', value: 'manage_accounts_black_24dp' },
        { key: 'add', value: 'add_black_24dp' },
        { key: 'arrow_back', value: 'arrow_back_ios_black_24dp' },
        { key: 'arrow_drop_down', value: 'arrow_drop_down_black_24dp' },
        { key: 'arrow_forward', value: 'arrow_forward_ios_black_24dp' },
        { key: 'arrow_left', value: 'arrow_left_black_24dp' },
        { key: 'arrow_right', value: 'arrow_right_black_24dp' },
        { key: 'brand_logo', value: 'fourPetal_rosette' },
        { key: 'casino', value: 'casino_black_24dp' },
        { key: 'close', value: 'close_black_24dp' },
        { key: 'dashboard', value: 'dashboard_black_24dp' },
        { key: 'date_range', value: 'date_range_black_24dp' },
        { key: 'delete', value: 'delete_black_24dp' },
        { key: 'density_large', value: 'density_large_black_24dp' },
        { key: 'density_medium', value: 'density_medium_black_24dp' },
        { key: 'density_small', value: 'density_small_black_24dp' },
        { key: 'done', value: 'done_black_24dp' },
        { key: 'edit', value: 'edit_black_24dp' },
        { key: 'event', value: 'event_black_24dp' },
        { key: 'expand_less', value: 'expand_less_black_24dp' },
        { key: 'expand_more', value: 'expand_more_black_24dp' },
        { key: 'file_download', value: 'file_download_black_24dp' },
        { key: 'file_upload', value: 'file_upload_black_24dp' },
        { key: 'info', value: 'info_black_24dp' },
        { key: 'local_hospital', value: 'local_hospital_black_24dp' },
        { key: 'lock', value: 'lock_black_24dp' },
        { key: 'logout', value: 'logout_black_24dp' },
        { key: 'lotery', value: 'published_with_changes_black_24dp' },
        { key: 'manage_search', value: 'manage_search_black_24dp' },
        { key: 'menu', value: 'menu_black_24dp' },
        { key: 'more_horiz', value: 'more_horiz_black_24dp' },
        { key: 'more_vert', value: 'more_vert_black_24dp' },
        { key: 'navigate_before', value: 'navigate_before_black_24dp' },
        { key: 'navigate_next', value: 'navigate_next_black_24dp' },
        { key: 'notifications', value: 'notifications_black_24dp' },
        { key: 'palette', value: 'palette_black_24dp' },
        { key: 'password', value: 'password_black_24dp' },
        { key: 'person', value: 'person_black_24dp' },
        { key: 'portrait', value: 'portrait_black_24dp' },
        { key: 'refresh', value: 'refresh_black_24dp' },
        { key: 'reports', value: 'summarize_black_24dp'},
        { key: 'roles', value: 'vpn_key_black_24dp' },
        { key: 'save', value: 'save_black_24dp' },
        { key: 'schedule', value: 'schedule_black_24dp' },
        { key: 'selected', value:'check_circle_black_24dp'},
        { key: 'settings', value: 'settings_black_24dp' },
        { key: 'skills', value: 'skill-development' },
        { key: 'smile', value: 'sentiment_satisfied_black_24dp' },
        { key: 'surgeons', value: 'masks_black_24dp' },
        { key: 'task', value: 'task_black_24dp' },
        { key: 'tenants', value: 'business_black_24dp' },
        { key: 'tune', value: 'tune_black_24dp' },
        { key: 'users', value: 'people_black_24dp' },
        { key: 'visibility', value: 'visibility_black_24dp' },
        { key: 'visibility_off', value: 'visibility_off_black_24dp' },
        { key: 'reports', value: 'summarize_black_24dp'},
        { key: 'phone', value: 'call_black_24dp'},
        { key: 'cancel_request', value: 'event_busy_black_24dp'},
        { key: 'cancel', value: 'cancel_black_24dp'},
        { key: 'description', value: 'description_black_24dp'},
        { key: 'contact', value: 'contact_mail_FILL0_wght300_GRAD0_opsz24'},
        { key: 'address', value: 'person_pin_circle_FILL0_wght300_GRAD0_opsz24'},
        { key: 'payment', value: 'cash-coin'},
        { key: 'actionHR', value: 'card-list'}



    ];
    constructor(
        private _matIconRegistry: MatIconRegistry,
        private _domSanitizer: DomSanitizer) { }
    public registerIcons(): void {
        this.loadIcons(this.icons, this.iconsPath);
    }
    public getIcon(key): Promise<SVGElement> {
        return this._matIconRegistry.getNamedSvgIcon(key).toPromise();
    }
    private loadIcons(icons: KeyValue<string, string>[], iconUrl: string): void {
        icons.forEach((icon) => {
            this._matIconRegistry.addSvgIcon(icon.key, this._domSanitizer.bypassSecurityTrustResourceUrl(`${iconUrl}/${icon.value}.svg`));
        });
    }
}
