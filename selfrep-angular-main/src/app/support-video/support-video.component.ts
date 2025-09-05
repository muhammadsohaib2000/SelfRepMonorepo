import { Component, Inject, Injector, OnDestroy } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AccountServiceProxy, API_BASE_URL, DocumentDto, SupportVideoServiceProxy, VideoDto, VideoDtoPagedResultDto } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { VideoFormComponent } from './video-form/video-form.component';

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
export class SupportVideoComponent extends PagedListingComponentBase<VideoDto> implements OnDestroy {

    videos: VideoDto[] = [];
    keyword = '';
    userId: number;
    subscriptions: Subscription[] = [];
    docUrl: string;
    private baseURL: string;

    constructor(
        injector: Injector,
        private _videoService: SupportVideoServiceProxy,
        private _dialog: MatDialog,
        private _accountService: AccountServiceProxy, @Inject(API_BASE_URL) baseUrl?: string) {
        super(injector);
        this.baseURL = baseUrl;
    }

    ngOnInit(): void {
        this.refresh();
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    add(): void {
        this.showCreateOrEditDialog();
    }

    edit(document: DocumentDto): void {
        this.showCreateOrEditDialog(document.id);
    }

    protected list(request: PagedVideoRequestDto, pageNumber: number, finishedCallback: Function): void {
        request.keyword = this.keyword;
        request.userId = this.appSession.user.id;
        request.sortField = this.sortField;
        request.descending = this.descending;

        let subscription1 = this._videoService
            .getAll(
                undefined,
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

    private showCreateOrEditDialog(id?: number): void {
        let createOrEditDocumentDialog;

        let dialogConfig = {
            panelClass: 'container',
            maxWidth: window.innerWidth < 768 ? '99vw' : '65vw',
            minHeight: '30vh',
            maxHeight: '80vh',
            position: {
                top: '15vh'
            },
            data: id,
            disableClose: true,
            hasBackdrop: true
        };
        createOrEditDocumentDialog = this._dialog.open(VideoFormComponent, dialogConfig);
        let subscription4 = createOrEditDocumentDialog.afterClosed().subscribe(result => {
            if (result) {
                this.refresh();
            }
        });
        this.subscriptions.push(subscription4);
    }
}
