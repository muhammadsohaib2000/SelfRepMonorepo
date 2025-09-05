import { Component, Injector, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';

@Component({
  selector: 'app-subscription-checkout',
  templateUrl: './subscription-checkout.component.html',
  styleUrls: ['./subscription-checkout.component.less']
})
export class SubscriptionCheckoutComponent extends AppComponentBase implements OnInit {

  constructor( injector: Injector, private router: Router) {super(injector); }

  ngOnInit()
  {
    abp.notify.success(this.l('SubscriptionSuccess'));
    this.router.navigate(['app','payment-subscription-logs']);
  }
}
