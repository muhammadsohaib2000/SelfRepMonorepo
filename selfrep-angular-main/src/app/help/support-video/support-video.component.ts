import { Component, Inject, Injector, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AccountServiceProxy, API_BASE_URL, DocumentDto, SubscriptionServiceProxy, SupportVideoServiceProxy, VideoDto, VideoDtoPagedResultDto } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

class PagedVideoRequestDto extends PagedRequestDto {
    keyword: string;
    sortField: string;
    userId: number;
    descending: boolean;
}

@Component({
    templateUrl: './support-video.component.html',
    styleUrls: ['./support-video.component.less']
})
export class HelpSupportVideoComponent extends PagedListingComponentBase<VideoDto> implements OnDestroy {

    videos: VideoDto[] = [];
    keyword = '';
    userId: number;
    subscriptions: Subscription[] = [];
    docUrl: string;
    private baseURL: string;

    isModalOpen = false;
    currentVideoUrl: SafeResourceUrl | null = null;

    isActive = false;
    isInitialized = false;

    constructor(
        injector: Injector,
        private _videoService: SupportVideoServiceProxy,
        private _dialog: MatDialog,
        private sanitizer: DomSanitizer,
        private _accountService: AccountServiceProxy, 
        private _subscriptionService: SubscriptionServiceProxy,
        @Inject(API_BASE_URL) baseUrl?: string) {
        super(injector);
        this.baseURL = baseUrl;
    }

    ngOnInit(): void {
        this.loadPermissionForVideos();
        this.refresh();
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    protected list(request: PagedVideoRequestDto, pageNumber: number, finishedCallback: Function): void {
        request.keyword = this.keyword;
        request.userId = this.appSession.user.id;
        request.sortField = this.sortField;
        request.descending = this.descending;

        let subscription1 = this._videoService
            .getAll(
                false,
                request.keyword,
                request.sortField,
                request.descending,
                request.skipCount,
                request.maxResultCount
            )
            .pipe(
                finalize(() => {
                    finishedCallback();
                })
            )
            .subscribe((result: VideoDtoPagedResultDto) => {
                this.videos = result.items;            
                this.totalItems = result.totalCount;
                this.showPaging(result, pageNumber);
            });
        this.subscriptions.push(subscription1);
    }

    protected delete(entity: VideoDto): void {
        abp.message.confirm(
            this.l('VideoDeleteWarningMessage', entity.name),
            ' ',
            (result: boolean) => {
                if (result) {
                    let subscription2 = this._videoService.delete(entity.id).subscribe(() => {
                        abp.notify.success(this.l('SuccessfullyDeleted'));
                        this.refresh();
                    });
                    this.subscriptions.push(subscription2);
                }
            }
        );
    }
    
    getYoutubeThumbnail(url: string): string {
        const videoId = url.split('/embed/')[1];
        return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
    }

    openModal(videoUrl: string): void {
        this.currentVideoUrl = this.sanitizer.bypassSecurityTrustResourceUrl(videoUrl);
        this.isModalOpen = true;
    }
    
    closeModal(): void {
        this.isModalOpen = false;
        this.currentVideoUrl = null;
    }

    loadPermissionForVideos() {
        let subscription3 = this._subscriptionService.haveActiveSubscription()
        .pipe(
            finalize(() => {
                this.isInitialized = true;
            })
        )
        .subscribe((result: boolean) => {
            this.isActive = result;
        });
        this.subscriptions.push(subscription3);
    }

    clearFilters() {
        this.keyword = '';
        this.getDataPage(1);
    }
}
