import { HttpClient } from '@angular/common/http';
import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormGroupDirective, NgForm, ValidationErrors, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { ChangeUserImageDto, UserServiceProxy } from '@shared/service-proxies/service-proxies';
import { ImageCroppedEvent } from 'ngx-image-cropper';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
export class FormGroupErrorStateMatcher implements ErrorStateMatcher {
    constructor(private formGroup: FormGroup) { }
    public isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
        return control && control.dirty && control.touched && this.formGroup && this.formGroup.errors && this.formGroup.errors.areEqual;
    }
}
@Component({
    selector: 'app-change-image',
    templateUrl: './change-image.component.html',
    styleUrls: ['./change-image.component.less']
})
export class ChangeImageComponent extends AppComponentBase implements OnInit, OnDestroy {
    subscriptions: Subscription[] = [];
    private static areEqual(c: AbstractControl): ValidationErrors | null {
        const keys: string[] = Object.keys(c.value);
        for (const i in keys) {
            if (i !== '0' && c.value[keys[+i - 1]] !== c.value[keys[i]]) {
                return { areEqual: true };
            }
        }
    }
    public parentFormGroup: FormGroup;
    public passwordsFormGroup: FormGroup;
    public isLoading: boolean;
    public equalMatcher: FormGroupErrorStateMatcher;
    public noImage = true;
    userImage = '';
    imageChangedEvent: any = '';
    croppedImage: any = '';
    selectedFile: File;
    public constructor(
        injector: Injector,
        private userServiceProxy: UserServiceProxy,
        private router: Router,
        private http: HttpClient
    ) {
        super(injector);
    }
    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }
    public ngOnInit() {
        this.isLoading = true;
        this.userImage = this.appSession.getUserImage();
        this.passwordsFormGroup = new FormGroup({
            'newPassword': new FormControl('', [
                Validators.required,
                Validators.pattern('(?=^.{8,}$)(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?!.*\\s)[0-9a-zA-Z!@#$%^&*()]*$')]),
            'repeatNewPassword': new FormControl('', [Validators.required])
        }, ChangeImageComponent.areEqual);
        this.parentFormGroup = new FormGroup({
            'currentPassword': new FormControl('', [Validators.required]),
            'passwords': this.passwordsFormGroup
        });
        this.equalMatcher = new FormGroupErrorStateMatcher(this.passwordsFormGroup);
        this.doneLoading();
    }
    imageCropped(event: ImageCroppedEvent) {
        this.croppedImage = event.base64;
    }
    imageLoaded() {
        // show cropper
    }
    cropperReady() {
        // cropper ready
    }
    loadImageFailed() {
        // show message
    }
    public onFileChanged(event) {
        this.selectedFile = event.target.files[0];
        if (!this.isFileImage(this.selectedFile) || this.selectedFile.size > 1048576) {  // if > 1Mb
            document.getElementById('fileName').setAttribute('value', '');
            document.getElementById('btnSubmit').setAttribute('disabled', 'disabled');
            alert('Please check file extension and size.');
        } else {
            this.noImage = false;
            this.imageChangedEvent = event;
            document.getElementById('fileName').setAttribute('value', this.selectedFile.name);
            document.getElementById('btnSubmit').removeAttribute('disabled');
        }
    }
    public uploadImage(formValue: any) {
        // Converting image to string64
        const reader = new FileReader();
        const file: File = this.selectedFile;
        const changeUserImageDto = new ChangeUserImageDto();
        reader.onload = () => {
            changeUserImageDto.userImage = this.croppedImage;
            changeUserImageDto.userImageFileName = this.selectedFile.name;
            this.isLoading = true;
            // uploading image
            let subscription = this.userServiceProxy.changeUserImage(changeUserImageDto)
                .pipe(
                    finalize(() => {
                        this.doneLoading();
                    })
                )
                .subscribe(success => {
                    if (success) {
                        abp.message.success('Image changed successfully', 'Success');
                        location.reload();
                    }
                });
            this.subscriptions.push(subscription);
        };
        reader.readAsDataURL(file);
    }
    private isFileImage(file) {
        return file && file['type'].split('/')[0] === 'image';
    }
    private doneLoading(): void {
        this.isLoading = false;
    }
}
