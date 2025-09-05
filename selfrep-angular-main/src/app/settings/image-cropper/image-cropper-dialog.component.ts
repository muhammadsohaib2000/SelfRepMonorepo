import { Component, Injector, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { CropperPosition, ImageCroppedEvent, LoadedImage } from 'ngx-image-cropper';

export class Position implements CropperPosition {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
}
@Component({
    selector: 'app-image-cropper',
    templateUrl: './image-cropper-dialog.component.html',
    styleUrls: ['./image-cropper-dialog.component.less']
})
export class ImageCropperDialogComponent extends AppComponentBase implements OnInit {

    imageChangedEvent: any = '';
    croppedImage: any = '';
    smallImage: any = '';
    maxSizeSmallImage: number = 70;
    showCropper = false;
    selectedFile: File;
    currentLogo: any = '';
    position: Position = { x1: 0, x2: 0, y1: 0, y2: 0 };

    constructor(
        injector: Injector,
        private _dialogRef: MatDialogRef<ImageCropperDialogComponent>,
        // @Optional() @Inject(MAT_DIALOG_DATA) private settingData: any,
        private _dialog: MatDialog
    ) {
        super(injector);
    }
    ngOnInit() {
        this.currentLogo = this.setting.get('App.Logo');
    }
    fileChangeEvent(event: any): void {
        this.imageChangedEvent = event;
        this.selectedFile = event.target.files[0];
    }
    async imageCropped(event: ImageCroppedEvent) {
        this.croppedImage = event.base64;
        let scale = this.maxSizeSmallImage / event.height;
        if (scale >= 1) {
            this.smallImage = event.base64;
        } else {
            this.smallImage = await this.base64Resize(event.base64, scale);
        }
    }

    imageLoaded(image: LoadedImage) {
        // show cropper
        this.showCropper = true;
        // set start position
        setTimeout(() => {
            this.position.x1 = 0;
            this.position.y1 = 0;
            this.position.x2 = image.original.size.width;
            this.position.y2 = image.original.size.height;
        }, 2);
    }
    cropperReady() {
        // cropper ready
    }
    loadImageFailed() {
        // show message
    }

    save() {
        // this.settingData['croppedImage'] = this.croppedImage;
        // this.settingData['fileName'] = this.selectedFile.name;

        this._dialogRef.close({ croppedImage: this.croppedImage, smallImage: this.smallImage, fileName: this.selectedFile.name });
        // this._dialog.open(SettingsDialogComponent, this.settingData)
    }

    close(result: any) {
        this._dialogRef.close(result);
    }

    base64Resize(sourceBase64, scale): Promise<string> {
        return new Promise((resolve) => {
            const _scale = scale;
            var img = document.createElement('img');
            img.setAttribute("src", sourceBase64);

            img.onload = () => {
                var canvas = document.createElement('canvas');
                canvas.width = img.width * _scale;
                canvas.height = img.height * _scale;

                var ctx = canvas.getContext("2d");
                var cw = canvas.width;
                var ch = canvas.height;
                var maxW = img.width * _scale;
                var maxH = img.height * _scale;

                var iw = img.width;
                var ih = img.height;
                var scl = Math.min((maxW / iw), (maxH / ih));
                var iwScaled = iw * scl;
                var ihScaled = ih * scl;
                canvas.width = iwScaled;
                canvas.height = ihScaled;
                ctx.drawImage(img, 0, 0, iwScaled, ihScaled);
                const newBase64 = canvas.toDataURL("image/png", scl);
                resolve(newBase64);
            };
        });
    }
}
