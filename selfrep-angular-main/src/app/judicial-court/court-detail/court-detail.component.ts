import { AfterContentInit, Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppConsts, ProvinceOrState } from '@shared/AppConsts';
import { AppComponentBase } from '@shared/app-component-base';
import { ControlInfo, _Mode, _Type, _Utils, _Validators } from '@shared/components/form-control/form-control.component';
import { CourtsDto, CourtsServiceProxy } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

interface TelephonePrefix {
    province: string;
    prefix: string;
}

@Component({
    selector: 'app-court-detail',
    templateUrl: './court-detail.component.html',
    styleUrls: ['./court-detail.component.scss']
})
export class CourtDetailComponent extends AppComponentBase implements OnInit, AfterContentInit, OnDestroy {
    debug: boolean = false;

    public phoneMask = ['(', /\d/, /\d/, /\d/, ')', '-',/\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/];

    countryProvinces: ProvinceOrState[] = [];
    supportedCountries = AppConsts.supportedCountries;

    prefix: TelephonePrefix[] = [
        { province: 'Alberta (403)', prefix: '(403)' },
        { province: 'Alberta (780)', prefix: '(780)' },
        { province: 'Alberta (855)', prefix: '(855)' },
        { province: 'British Columbia (250)', prefix: '(250)' },
        { province: 'British Columbia (604)', prefix: '(604)' },
        { province: 'New Bruinswick (506)', prefix: '(506)' },
        { province: 'New Foundland (709)', prefix: '(709)' },
    ];
    // members

    id: number;
    mode: _Mode = undefined;
    title: string;
    errors: any;
    busy: boolean = false;
    subscriptions: Subscription[] = [];
    saving = false;
    model: any = undefined;
    activeUserId: number;

    // constructor
    constructor(
        injector: Injector,
        private _activateRoute: ActivatedRoute,
        public _modelService: CourtsServiceProxy,
        private _router: Router,
    ) {
        super(injector);
    }
    // hooks
    ngOnInit(): void {
        this.initialize();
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

    initialize(): void {
        // route
        this.id = Number(this._activateRoute.snapshot.paramMap.get('id'));
        // sync
        this.mode = this.id > 0 ? _Mode.edit : _Mode.create;
        this.title = this.l(this.mode === _Mode.edit ? "JudicialCourtsEdit" : "JudicialCourtsCreate");

        this.activeUserId = this.appSession.userId;

    }

    loadDataModel(): void {
        if (this.mode === _Mode.edit) {
            this.model = new CourtsDto();
            this.busy = true;
            let subscription = this._modelService.get(this.id).subscribe(result => {
                this.loadProvinces({value: result.country});
                this.model = result;
                this.busy = false;
            });
            this.subscriptions.push(subscription);
        } else {
            this.model = new CourtsDto();
        }
    }

    save($event: any): void {
        this.mode === _Mode.edit ? this.edit() : this.create();
    }
    edit(): void {
        this.busy = true;
        let subscription3 = this._modelService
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
        this.model.userId = this.activeUserId;
        let subscription2 = this._modelService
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
        let route = 'app/judicial/courts'
        this._router.navigate([route]);
    }

    loadProvinces(selection) {
        switch (selection.value) {
            case 'CA': {
                this.countryProvinces = AppConsts.canadaProvinces;
                break;
            }
            case 'US': {
                this.countryProvinces = AppConsts.unitedStatesProvinces;
                break;
            }
        }
    }

    isFacsimilePrefixRequired(): boolean {
        return !!this.model.facsimile;
    }

    isRegistryPrefixRequired(): boolean {
        return !!this.model.registry;
    }
}
