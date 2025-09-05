import { HttpClient, HttpEventType } from '@angular/common/http';
import { Component, EventEmitter, Inject, Injector, Input, OnChanges, OnInit, Optional, Output, SimpleChanges } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { AppComponentBase } from '@shared/app-component-base';
import { _Mode, _Type, _Utils } from '@shared/components/form-control/form-control.component';
import { API_BASE_URL, FileStorageServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';


class FileInfo {
    file: File;
    name: string;
    size: string;

    constructor(file: File) {
        if (file) {
            this.file = file;
            this.name = file.name;
            this.size = this.calculate_size();
        }
    }
    private calculate_size() {
        let size = this.file.size;
        if (size > 1048576) {
            size = Math.round(size / 1048576);
            return `${size} MB`
        }
        if (size > 1024) {
            size = Math.round(size / 1024);
            return `${size} KB`
        }
        return `${size} B`
    }
}


export interface StorageFile {
    File: string
}

@Component({
    selector: 'app-file-input',
    templateUrl: './file-input.component.html',
    styleUrls: ['./file-input.component.scss']
})
export class FileInputComponent extends AppComponentBase implements OnInit, OnChanges {

    @Input('label')
    label: string;
    @Input('color')
    color: string = 'primary';
    @Input('required')
    required: boolean = false;
    @Input('accept-type')
    accept: string = '';
    @Input('fileUrl')
    fileUrl: string;
    @Input('form-control')
    fileFC: FormControl;

    @Output('onSaved')
    savedUrl: EventEmitter<string> = new EventEmitter<string>();

    @Output('onSaving')
    saving: EventEmitter<boolean> = new EventEmitter<boolean>();

    file_info: FileInfo = null;
    uploadProgress: number = null;
    http: HttpClient;
    baseUrl: string;
    fileName: string;
    uploadSub: Subscription;
    isUploading: boolean = false;


    constructor(injector: Injector,
        private _storageService: FileStorageServiceProxy,
        @Inject(HttpClient) http: HttpClient,
        @Optional() @Inject(API_BASE_URL) baseUrl?: string
    ) {
        super(injector);
        this.http = http;
        this.baseUrl = baseUrl !== undefined && baseUrl !== null ? baseUrl : "";
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (this.fileUrl) {
            this.file_info = new FileInfo(null);
            this.file_info.name = this.fileUrl;
            this.file_info.file = new File([""], this.fileUrl, { type: "video/mp4", lastModified: 0 });
        }
    }

    ngOnInit(): void {
        if (this.fileFC == undefined) {
            if (this.required) {
                this.fileFC = new FormControl('', [Validators.required]);
            } else {
                this.fileFC = new FormControl('', []);
            }
        }
    }

    onFileSelected(event) {
        const file: File = event.target.files[0];
        this.file_info = new FileInfo(file);
        if (file) {
            this.saving.emit(true);
            this.isUploading = true;
            this.fileName = file.name;
            const formData = new FormData();
            formData.append("file", file);
            let url = `${this.baseUrl}/api/services/app/FileStorage/Upload`;
            const upload$ = this.http.post<any>(url, formData, {
                reportProgress: true,
                observe: 'events'
            })
                .pipe(
                    finalize(() => this.reset())
                );

            this.uploadSub = upload$.subscribe(event => {
                if (event.type == HttpEventType.UploadProgress) {
                    this.uploadProgress = Math.round(100 * (event.loaded / event.total));
                }
                if (event.type == HttpEventType.Response) {
                    this.fileUrl = event.body.result.url;
                    this.savedUrl.emit(this.fileUrl);
                    this.saving.emit(false);
                }
            })
        }
    }

    cancelUpload() {
        this.uploadSub.unsubscribe();
        this.clear();
        this.reset();
    }

    delete() {
        this._storageService.delete(this.fileUrl).subscribe(() => {
            this.clear();
            this.reset();
        });
    }

    clear() {
        this.file_info = null;
        this.fileFC.setValue(null);
    }

    reset() {
        this.uploadProgress = null;
        this.uploadSub = null;
    }
}
