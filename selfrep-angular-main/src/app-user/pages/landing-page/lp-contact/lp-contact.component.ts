import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {FormControl, FormGroup} from "@angular/forms";
import { SupportVideoServiceProxy, VideoDto } from '@shared/service-proxies/service-proxies';
import {ButtonAction} from "../../../../shared/shared.module";
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
    selector: 'app-lp-contact',
    templateUrl: './lp-contact.component.html',
    styleUrls: ['./lp-contact.component.less']
})
export class LpContactComponent implements OnInit {

    @Output() action = new EventEmitter<ButtonAction>();

    videoForm: FormGroup = new FormGroup({
        firstname: new FormControl(''),
        lastname: new FormControl(''),
        email: new FormControl('')
    });

    videos: VideoDto[] = [];

    safeUrls: SafeResourceUrl[] = [];

    constructor(private _videoService: SupportVideoServiceProxy, private sanitizer: DomSanitizer) {
    }


    ngOnInit(): void {
        this._videoService
            .getAllWithUrl()
            .subscribe((results: VideoDto[]) => {
                if (results.length > 0) {
                    results.forEach(result => {
                        if (result.landingPageVideo) {
                            this.videos.push(result);
                        }
                    });
                }
                this.videos.forEach(video => {
                    this.safeUrls.push(this.sanitizer.bypassSecurityTrustResourceUrl(video.url));
                });
            });
    }

    doGetAccess() {
        this.action.emit(ButtonAction.GetAccess);
    }

}
