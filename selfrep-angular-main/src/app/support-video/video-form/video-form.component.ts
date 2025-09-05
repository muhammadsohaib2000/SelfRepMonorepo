import { HttpClient } from '@angular/common/http';
import { Component, Inject, Injector, OnDestroy, OnInit, Optional } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { ControlInfo, _Mode, _Type, _Utils } from '@shared/components/form-control/form-control.component';
import { API_BASE_URL, CreateVideoDto, FileParameter, SupportVideoServiceProxy, VideoDto } from '@shared/service-proxies/service-proxies';
import * as dayjs from 'dayjs';
import { Observable, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

interface Region {
    value: string;
    viewValue: string;
}

@Component({
    selector: 'app-video-form',
    templateUrl: './video-form.component.html',
    styleUrls: ['./video-form.component.less']
})
export class VideoFormComponent extends AppComponentBase implements OnInit, OnDestroy {

    saving = false;
    video: CreateVideoDto = new CreateVideoDto();
    checkedRolesMap: { [key: string]: boolean } = {};
    defaultRoleCheckedStatus = false;
    subscriptions: Subscription[] = [];

    fileSelected: boolean;
    fileValue: string = '';

    baseURL: string = '';

    docFile: FileParameter = { data: '', fileName: '' };

    formDefinition = [
        {
            class: 'col-md-12',
            controls: [
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'name', display: this.l('Name'), tabindex: '1', value: '',
                    validation: [Validators.required],
                    autocomplete: "name"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.text, name: 'url', display: this.l('Url'), tabindex: '1', value: '',
                    validation: [Validators.required],
                    autocomplete: "url"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.textarea, name: 'description', display: this.l('Description'), tabindex: '2', value: '',
                    validation: [],
                    autocomplete: "description"
                }),
                new ControlInfo({
                    mode: _Mode.any, type: _Type.checkbox, name: 'landingPageVideo', display: this.l('IsLandingPageVideo'), tabindex: '3', value: false,
                    validation: [],
                }),
            ]
        }
    ];
    formGroup: FormGroup = new FormGroup({});
    videoFormControl: FormControl = new FormControl('', [Validators.required]);
    files: File[] = [];

    constructor(
        injector: Injector,
        public _videoService: SupportVideoServiceProxy,
        private _dialogRef: MatDialogRef<VideoFormComponent>,
        private http: HttpClient,
        @Optional() @Inject(MAT_DIALOG_DATA) private _id: number,
        @Inject(API_BASE_URL) baseUrl?: string) {
        super(injector);
        this.baseURL = baseUrl;
    }

    addControlByMode(info: ControlInfo): boolean {
        return info.mode === _Mode.any;
    }

    buildFormGroup(): void {
        Object.values(this.formDefinition).forEach((column) => {
            Object.values(column.controls).forEach((info) => {
                if (this.addControlByMode(info)) {
                    _Utils.formGroupAddControls(this.formGroup, info);
                }
            });
        });
        //this.formGroup.addControl('url', this.videoFormControl);
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    ngOnInit(): void {
        this.buildFormGroup();
        if (this._id !== 0 && this._id !== undefined) {
            let subscription1 = this._videoService.get(this._id).subscribe(result => {
                this.video = result;
                this.formGroup.controls['name'].setValue(this.video.name);
                this.formGroup.controls['description'].setValue(this.video.description);
                this.formGroup.controls['url'].setValue(this.video.url);
                this.formGroup.controls['landingPageVideo'].setValue(this.video.landingPageVideo);
                // var file = new File([""], this.video.url, {type: "video/mp4", lastModified: 0});
                //this.videoFormControl.setValue(file, { emitModelToViewChange: false});
            });

            this.subscriptions.push(subscription1);
        }
    }

    getDayjs(date: Date): dayjs.Dayjs {
        return dayjs(date);
    }

    save(): void {
        if (this.formGroup.valid) {
            this.saving = true;
            this.video.name = this.formGroup.controls['name'].value;
            this.video.description = this.formGroup.controls['description'].value;
            this.video.url = this.formGroup.controls['url'].value;
            this.video.landingPageVideo = this.formGroup.controls['landingPageVideo'].value;
            if (this._id !== 0 && this._id !== undefined) {
                this.update();
            } else {
                this.create();
            }
        }
    }

    create(): void {
        let subscription = this._videoService
        .create(this.video)
        .pipe(
            finalize(() => {
                this.saving = false;
            })
        )
        .subscribe((response) => {
            this.notify.info(this.l('SavedSuccessfully'));
            this.close(true);
        });
    this.subscriptions.push(subscription);
    }

    update(): void {
        var dto = new VideoDto();
        dto.id = this._id;
        dto.name = this.video.name;
        dto.description = this.video.description;
        dto.url = this.video.url;
        dto.landingPageVideo = this.video.landingPageVideo;
        let subscription = this._videoService
        .update(dto)
        .pipe(
            finalize(() => {
                this.saving = false;
            })
        )
        .subscribe((response) => {
            this.notify.info(this.l('SavedSuccessfully'));
            this.close(true);
        });
    this.subscriptions.push(subscription);
    }

    close(result: any): void {
        this._dialogRef.close(result);
    }

    onFileSaved(url: string){
        this.video.url = url;
    }

    onFileSaving(saving: boolean){
        this.saving = saving;
    }
}
