import { Component, Injector, OnDestroy } from '@angular/core';
import { PagedListingComponentBase, PagedRequestDto } from '@shared/paged-listing-component-base';
import { CouponsDto, CouponsDtoPagedResultDto, CouponsServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

class PagedCouponRequestDto extends PagedRequestDto {
  keyword: string;
  sortField: string;
  descending: boolean;
}

@Component({
  selector: 'app-coupon-manager',
  templateUrl: './coupon-manager.component.html',
  styleUrls: ['./coupon-manager.component.less']
})
export class CouponManagerComponent extends PagedListingComponentBase<CouponsDto> implements OnDestroy  {

  coupons: CouponsDto[] = [];
  keyword = '';
  userId: number;
  subscriptions: Subscription[] = [];
  enableRegistration: boolean = false;
  couponToRelease: number = 100;

  constructor(
    injector: Injector,
    private _couponService: CouponsServiceProxy)
    {
      super(injector);
    }

  protected list(request: PagedCouponRequestDto, pageNumber: number, finishedCallback: Function): void {
    request.keyword = this.keyword;
    request.sortField = this.sortField;
    request.descending = this.descending;

    let subscription1 = this._couponService
            .getAll(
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
            .subscribe((result: CouponsDtoPagedResultDto) => {

                this.coupons = result.items;
                console.log(this.coupons);
                this.showPaging(result, pageNumber);
            });
        this.subscriptions.push(subscription1);
    }

    protected delete(coupon: CouponsDto): void {
        abp.message.confirm(
        this.l('CouponDeleteWarningMessage', coupon.name),
        ' ',
        (result: boolean) => {
            if (result) {
                let subscription2 = this._couponService.delete(coupon.id).subscribe(() => {
                    abp.notify.success(this.l('SuccessfullyDeleted'));
                    this.refresh();
                });
                this.subscriptions.push(subscription2);
            }
        }
    );
    }

    ngOnInit(): void {
        this.refresh();
    }

    ngOnDestroy(): void {
        this.subscriptions.forEach((subscription) => subscription.unsubscribe());
    }

    clearFilters(): void {
        this.keyword = '';
        this.pageNumber = 1;
        this.getDataPage(this.pageNumber);
  }
}
