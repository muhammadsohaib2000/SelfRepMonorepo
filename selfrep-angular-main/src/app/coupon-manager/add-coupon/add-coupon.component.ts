import { HttpClient } from '@angular/common/http';
import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { AppComponentBase } from '@shared/app-component-base';
import { CouponsServiceProxy, CreateCouponDto } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-add-coupon',
  templateUrl: './add-coupon.component.html',
  styleUrls: ['./add-coupon.component.less']
})
export class AddCouponComponent extends AppComponentBase implements OnInit, OnDestroy {
  
  saving = false;
  coupon: CreateCouponDto = new CreateCouponDto();  
  subscriptions: Subscription[] = []; 
  batch: number = 1;

  constructor(
    injector: Injector, 
    public _couponService: CouponsServiceProxy, 
    private _dialogRef: MatDialogRef<AddCouponComponent>,
    private http: HttpClient) 
    { 
      super(injector); 
    }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  ngOnInit(): void {
    this.coupon.name = this.makeCouponName(7);    
  }

  makeCouponName(length) {
    let result = '';
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    const charactersLength = characters.length;
    let counter = 0;
    while (counter < length) {
      result += characters.charAt(Math.floor(Math.random() * charactersLength));
      counter += 1;
    }
    return result;
}

  save(): void {
    this.saving = true;  

    if (this.batch > 1)
    {
      for (let i = 1; i <= this.batch; i++) {

        this.coupon.name = this.makeCouponName(7); 

        this._couponService
        .create(this.coupon)
        .pipe(
            finalize(() => {
                this.saving = false;                
            })
        )
        .subscribe((response) => { 
            this.notify.info(this.l('SavedSuccessfully'));
            this.close(true);
        });         
      }      
    }
    else
    {
      let subscription = this._couponService
        .create(this.coupon)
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
  }

  close(result: any): void {
    this._dialogRef.close(result);
  }

}
