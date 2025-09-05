import { AfterContentInit, Component, Injector, Inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/app-component-base';
import { ControlInfo, _Mode, _Pattern, _Type, _Utils, _Validators } from '@shared/components/form-control/form-control.component';
import { AddPaymentStripeDto, AddSubscriptionDto, CouponsDto, CouponsServiceProxy, PaymentStripeServiceProxy, StripeCardDto, 
         SubscriptionRangeDto, SubscriptionServiceProxy, UsersSubscriptionCheckoutDto, UsersSubscriptionsServiceProxy } from '@shared/service-proxies/service-proxies';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-payment-subscription',
  templateUrl: './payment-subscription.component.html',
  styleUrls: ['./payment-subscription.component.less']
})
export class PaymentSubscriptionComponent  extends AppComponentBase implements OnInit, AfterContentInit, OnDestroy {

  // Definitions
  errors: any;
  busy: boolean = false;
  subscriptions: Subscription[] = [];
  mode: _Mode = _Mode.create;
  userId: number = null;
  isLinear: boolean = true;
  currentSubscription: string = "";
  showOneTimePlan: boolean = false;
  showSubscriptionPlan: boolean = false;
  showCoupon: boolean = false;

  // Class

  planSelected: number = 0;
  textButtonPlanOneTime: string = "Choose Plan";
  textButtonPlanMonthly: string = "Choose Plan";
  textButtonPlanYearly: string = "Choose Plan";

  //Confirm
  subscriptionPlanConfirm: string = "";
  subscriptionCostConfirm: string = "";
  subscriptionCostTotalConfirm: string = "";
  subscriptionDescriptionConfirm: string = "";
  subscriptionFeatures: string[];
  canConfirm: boolean = false;

  // Subscription
  stripeCard: StripeCardDto = new StripeCardDto();
  addPaymentStripeDto: AddPaymentStripeDto = new AddPaymentStripeDto();
  addSubscriptionDto: AddSubscriptionDto = new AddSubscriptionDto();

  //Coupon
  couponClaimed: CouponsDto = new CouponsDto();
  coupon: string = "";
  couponValue: number = 0;
  couponError: boolean = false;
  couponMessage: string = "";
  couponButton: boolean = false;

  oneTimePrice: number = 199.99;
  monthlyPrice: number = 39.99;
  yearlyPrice: number = 14.92;

  breakpoint: number;

  disableButtons = false;

  isCancelSubscription = false;
  isInitialized: boolean = false;

  private scriptElement: HTMLScriptElement;
  private inlineScript: HTMLScriptElement;

  constructor(
    injector: Injector,
    private _paymentStripeService: PaymentStripeServiceProxy,
    private _subscriptionService: SubscriptionServiceProxy,
    private _couponService: CouponsServiceProxy,
    private _usersSubscriptionsService : UsersSubscriptionsServiceProxy,
    private router: Router,
    private renderer: Renderer2    
    ) {
    super(injector);
  }

  ngOnInit(): void {    
    
    this.initialize();
    //this.couponValue = this.couponValue /100;
  }

  setGoogleTag() {
    this.scriptElement = this.renderer.createElement('script');
    this.scriptElement.type = 'text/javascript';
    this.scriptElement.async = true;
    this.scriptElement.src = 'https://www.googletagmanager.com/gtag/js?id=AW-16756117960';
    this.renderer.appendChild(document.head, this.scriptElement);

    const inlineScript = this.renderer.createElement('script');
    this.inlineScript.type = 'text/javascript';
    this.inlineScript.text = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'AW-16756117960');
    gtag('event', 'conversion', {'send_to': 'AW-16756117960/pGDsCJ2FsO0ZEMij-LU-'});
    `;
    this.renderer.appendChild(document.head, inlineScript);
  }

  ngAfterContentInit(): void {

  }
  ngOnDestroy(): void {
      this.subscriptions.forEach((subscription) => subscription.unsubscribe());

      if (this.scriptElement) {
        this.renderer.removeChild(document.head, this.scriptElement);
      }
      if (this.inlineScript) {
        this.renderer.removeChild(document.head, this.inlineScript);
      }
  }

  addControlByMode(info: ControlInfo): boolean {
    return info.mode === _Mode.any || info.mode === this.mode;
  }

  initialize(): void {
    this.switchPlan();
    this.canConfirmChange();
    this.userId = this.appSession.userId;
    this.breakpoint = (window.innerWidth <= 400) ? 1 : 3;

    this.getCurrentSubscription();
  }

  onResize(event) {
    this.breakpoint = (event.target.innerWidth <= 400) ? 1 : 3;
  }

  selectSubscription(target: string){
    if (target === 'SubscriptionOneTime') {
        this.textButtonPlanOneTime = "Selected Plan";
        this.textButtonPlanMonthly = "Choose Plan";
        this.textButtonPlanYearly = "Choose Plan";
        this.planSelected = 0;

    } else if (target === 'SubscriptionMonthly') {

        this.textButtonPlanOneTime = "Choose Plan";
        this.textButtonPlanMonthly = "Selected Plan";
        this.textButtonPlanYearly = "Choose Plan";
        this.planSelected = 1;

    }else if (target === 'SubscriptionYearly'){

        this.textButtonPlanOneTime = "Choose Plan";
        this.textButtonPlanMonthly = "Choose Plan";
        this.textButtonPlanYearly = "Selected Plan";

        this.planSelected = 2;
    }
    this.switchPlan();
    this.canConfirmChange();
  }

  switchPlan(): void {
    if(this.planSelected == 0)
    {
      this.addSubscriptionDto.type = "OneTime";
      this.subscriptionPlanConfirm = this.l("PaymentOneTimePlan");
      this.subscriptionCostConfirm = "$" + (this.oneTimePrice * (1 - this.couponValue)).toString() +" only";
      this.subscriptionCostTotalConfirm = "$" + (this.oneTimePrice * (1 - this.couponValue)).toString();
      this.subscriptionFeatures = [
        "One initiating form",
        "Child support calculator",
        "Online support library",
        "Online support videos",
        "One-Time All Documents Download"
      ];
    } else if (this.planSelected == 1)
    {
      this.addSubscriptionDto.type = "Monthly";
      this.subscriptionPlanConfirm = this.l("PaymentMonthlyPlan");
      this.subscriptionCostConfirm = "$" + (this.monthlyPrice * (1 - this.couponValue)).toString() + "/month";
      this.subscriptionCostTotalConfirm = "$" + (this.monthlyPrice * (1 - this.couponValue)).toString();
      this.subscriptionFeatures = [
        "One initiating form",
        "Child support calculator",
        "Online support",
        "Can upload answers",
        "Get a document",
        "Save answers for future use",
        "Get unlimited forms",
      ];
    } else if(this.planSelected == 2)
    {
      this.addSubscriptionDto.type = "Yearly";
      this.subscriptionPlanConfirm = this.l("PaymentYearlyPlan")
      this.subscriptionCostConfirm = "$" + (this.yearlyPrice* (1 - this.couponValue)).toString() + "/month";
      this.subscriptionCostTotalConfirm = "$" + (this.yearlyPrice * (1 - this.couponValue)).toString();
      this.subscriptionFeatures = [
        "One initiating form",
        "Child support calculator",
        "Online support",
        "Can upload answers",
        "Get a document",
        "Save answers for future use",
        "Get unlimited forms",
      ];
    } else
    {
      this.subscriptionPlanConfirm = "";
      this.subscriptionCostConfirm = "";
      this.subscriptionCostTotalConfirm = "";
      this.subscriptionDescriptionConfirm = "";
    }

    const subscription4 = this._subscriptionService.calculateRangeForNewSubscription(this.addSubscriptionDto.type).subscribe(
      (result: SubscriptionRangeDto) => {
        this.addSubscriptionDto.beginDate = result.beginDate;
        this.addSubscriptionDto.endDate = result.endDate;
      }
    );
    this.subscriptions.push(subscription4);
  }

  checkCoupon()
  {
    this.coupon.length > 0 ? this.couponButton = true : this.couponButton = false;
  }

  payPlan(typeSubscription: string) {
    
    if (typeSubscription== "OneTime") {
      //this.setGoogleTag();
    }

    this.disableButtons = true;

    if (typeSubscription == "OneTime") {
        this.textButtonPlanOneTime = "Selected Plan";
        this.textButtonPlanMonthly = "Choose Plan";
    }
        if (typeSubscription == "Monthly") {
        this.textButtonPlanOneTime = "Choose Plan";
        this.textButtonPlanMonthly = "Selected Plan";
    }

    let usersSubscriptionDto: UsersSubscriptionCheckoutDto = new UsersSubscriptionCheckoutDto();
    usersSubscriptionDto.typeSubscription = typeSubscription;
    usersSubscriptionDto.promotionCode = this.coupon;
    let usersSubscriptionSubscription = this._usersSubscriptionsService.checkout(usersSubscriptionDto).subscribe(
        (url: string) => {
            window.location.href = url;
        }, ((error) => {
            this.disableButtons = false;
            this.notify.error(error.error.message, this.l('PaymentSubscriptionError'));
        })
    );
    this.subscriptions.push(usersSubscriptionSubscription);
  }

  claimCoupon()
  {

  }

  fillStripePayment() : void {
    this.addPaymentStripeDto.card = this.stripeCard;
    this.addPaymentStripeDto.currency = "cad";

    if (this.planSelected == 0) {
      this.addPaymentStripeDto.description = "One-Time payment of user " + this.userId.toString();
      this.addPaymentStripeDto.amount = this.oneTimePrice * 1 * 100 * (1 - this.couponValue); // amount * months count * decimals * discount
    }
    if (this.planSelected == 1) {
        this.addPaymentStripeDto.description = "Monthly payment of user " + this.userId.toString();
        this.addPaymentStripeDto.amount = this.monthlyPrice * 1 * 100 *  (1 - this.couponValue); // amount * months count * decimals * discount
    } else if (this.planSelected == 2){
      this.addPaymentStripeDto.description = "Yearly payment of user " + this.userId.toString();
      this.addPaymentStripeDto.amount = this.yearlyPrice * 100 *  (1 - this.couponValue); // amount * decimals * discount
    }

  }

  fillSubscription(paymentId: number | null): void {
    if(this.planSelected == 0)
    {
      this.addSubscriptionDto.paymentId = paymentId;
    }
    else if(this.planSelected == 1)
    {
      this.addSubscriptionDto.paymentId = paymentId;
    }
    else if(this.planSelected == 2)
    {
      this.addSubscriptionDto.paymentId = paymentId;
    }
  }

  canConfirmChange() {
    if(this.planSelected == 0){
      this.canConfirm = true;
    }else if(this.checkCardStripeValid()){
      this.canConfirm = true;
    }else{
      this.canConfirm = false;
    }
  }

  checkCardStripeValid(): boolean {
    let isValid: boolean = true;
    if (
        this.stripeCard.name == null ||
        this.stripeCard.name == undefined ||
        this.stripeCard.name == ''
      ) {
      isValid = false;
    } else if(
      this.stripeCard.cardNumber == null ||
      this.stripeCard.cardNumber == undefined ||
      this.stripeCard.cardNumber == '' ||
      this.stripeCard.cardNumber.length < 15 ||
      this.stripeCard.cardNumber.length > 16
      )
    {
      isValid = false;
    } else if(
      this.stripeCard.expirationMonth == null ||
      this.stripeCard.expirationMonth == undefined ||
      this.stripeCard.expirationMonth == '' || this.stripeCard.expirationMonth.length > 2
      )
    {
      isValid = false;
    } else if(
      this.stripeCard.expirationYear == null ||
      this.stripeCard.expirationYear == undefined ||
      this.stripeCard.expirationYear == '' ||
      this.stripeCard.expirationYear.length > 2
    )
    {
      isValid = false;
    } else if(
      this.stripeCard.cvc == null ||
      this.stripeCard.cvc == undefined ||
      this.stripeCard.cvc == '' ||
      this.stripeCard.cvc.length > 4
      )
    {
      isValid = false;
    }
    return isValid;
  }

  confirm(): void {
    this.busy = true;
      this.fillStripePayment();
      const subscription2 = this._paymentStripeService.pay(this.addPaymentStripeDto)
      .subscribe((result) => {
          this.fillSubscription(result.id);
          const subscription3 = this._subscriptionService.addSubscription(this.addSubscriptionDto)
            .pipe(
              finalize(() => {
                  this.busy = false;
              })
            )
            .subscribe((result) => {
                this.busy = false;
                this.notify.info(this.l('PaymentSubscriptionSuccess'));

                this.couponClaimed.active = false;
                let couponSubsc2 = this._couponService.update(this.couponClaimed).subscribe();
                this.subscriptions.push(couponSubsc2);

                this.router.navigate(['app/home']);
                location.reload();

            }, (error) => {
                this.busy = false;
                this.notify.error(error.error.message, this.l('PaymentSubscriptionError'));
            });
          this.subscriptions.push(subscription3);
        },
        (errorPayment) => {
          this.busy = false;
          this.notify.error(errorPayment.error.message, this.l('PaymentSubscriptionError'));
        });
      this.subscriptions.push(subscription2);
  }

  updateStripeCardInformation(stripeCardInformation: StripeCardDto){
    this.stripeCard.name = stripeCardInformation.name;
    this.stripeCard.cardNumber = stripeCardInformation.cardNumber;
    this.stripeCard.expirationYear = stripeCardInformation.expirationYear;
    this.stripeCard.expirationMonth = stripeCardInformation.expirationMonth;
    this.stripeCard.cvc = stripeCardInformation.cvc;
    this.stripeCard.cardNumber = this.removeUnderscore(this.stripeCard.cardNumber);
    this.stripeCard.cardNumber = this.removeEmptySpace(this.stripeCard.cardNumber);
    this.stripeCard.expirationMonth = this.removeUnderscore(this.stripeCard.expirationMonth);
    this.stripeCard.expirationYear = this.removeUnderscore(this.stripeCard.expirationYear);
    this.stripeCard.cvc = this.removeUnderscore(this.stripeCard.cvc);
    this.canConfirmChange();
  }

  removeUnderscore(text: string | null | undefined) : string | null | undefined
  {
    let newText = '';
    for (let i = 0; i < text?.length; i++) {
      if(text[i] != '_'){
        newText += text[i];
      }
    }
    return newText;
  }

  removeEmptySpace(text: string | null | undefined) : string | null | undefined
  {
    let newText = '';
    for (let i = 0; i < text?.length; i++) {
      if(text[i] != ' '){
        newText += text[i];
      }
    }
    return newText;
  }

  getCurrentSubscription()
  {
    let subscriptionIni = this._subscriptionService
      .getLastUserSubscription()
      .pipe(finalize(() => { this.isInitialized = true; }))
      .subscribe(response => {
        this.currentSubscription = response.type;

        if (this.currentSubscription === "Unsubscribed")
        {
          this.showOneTimePlan = true;
          this.showSubscriptionPlan = false;
          this.showCoupon = true;
        }

        if (this.currentSubscription === "OneTime")
        {
          this.showSubscriptionPlan = true;
          this.showOneTimePlan = false;
          this.showCoupon = false;
        }

        if (this.currentSubscription === "Monthly")
        {
          this.showSubscriptionPlan = false;
          this.showOneTimePlan = false;
          this.showCoupon = false;
        }

      })

    this.subscriptions.push(subscriptionIni);
  }

  cancelSubscription() {
    this.isCancelSubscription = true;
    let subscriptionCancel = this._subscriptionService.cancelSubscription()
    .pipe(finalize(() => { 
      this.isCancelSubscription = false;
      window.location.reload();
    }))
    .subscribe((result: boolean) => {
      if (result) {
        this.notify.success(this.l("PaymentSubscriptionCancelSubscriptionSuccess"));
      } else {
        this.notify.success(this.l("PaymentSubscriptionCancelSubscriptionError"));
      }
    });

    this.subscriptions.push(subscriptionCancel);
  }
}
