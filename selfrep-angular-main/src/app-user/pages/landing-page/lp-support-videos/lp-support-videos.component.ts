import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { SupportVideoServiceProxy, VideoDto } from '@shared/service-proxies/service-proxies';
import { ButtonAction } from "../../../../shared/shared.module";

@Component({
    selector: 'app-lp-support-videos',
    templateUrl: './lp-support-videos.component.html',
    styleUrls: ['./lp-support-videos.component.less']
})
export class LpSupportVideosComponent implements OnInit {

    @Output() action = new EventEmitter<ButtonAction>();

    videos: VideoDto[] = [];

    constructor(private _videoService: SupportVideoServiceProxy,) {
    }

    ngOnInit(): void {
        this._videoService
            .getAllWithUrl()
            .subscribe((result: VideoDto[]) => {
                this.videos = result;
            });
    }

    doGetAccess() {
        this.action.emit(ButtonAction.GetAccess);
    }

}
