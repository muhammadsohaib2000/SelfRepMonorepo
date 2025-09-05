import {Component, Injector, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import {AppComponentBase} from '@shared/app-component-base';
import {
    AccountServiceProxy,
    AddPaymentMethodDto,
    CouponsDto,
    CouponsServiceProxy,
    PaymentIntentServiceProxy,
    PaymentSubscriptionType,
    PriceStripeServiceProxy,
    RegisterInput,
    RegisterPaidUserDto,
    StripePriceDto,
} from '@shared/service-proxies/service-proxies';
import {LoginService} from '../login/login.service';
import {NgForm} from "@angular/forms";
import { MatDialog } from '@angular/material/dialog';
import { LpEndUserDialogComponent } from 'app-user/pages/lp-end-user/lp-end-user-dialog.component';
import { loadStripe, StripeElements, StripeCardNumberElement, StripeCardExpiryElement, StripeCardCvcElement } from '@stripe/stripe-js';
import { AppConsts } from '@shared/AppConsts';

@Component({
    templateUrl: './register-paid.component.html',
    styleUrls: [
        './register-paid.component.less'
    ],
    styles: [
        `
            mat-form-field {
                width: 100%;
            }

            mat-checkbox {
                padding-bottom: 5px;
            }
        `
    ]
})
export class RegisterPaidComponent extends AppComponentBase implements OnInit {
    model: RegisterInput = new RegisterInput();
    saving = false;
    showPassword = false;

    agreement: boolean = false;

    isLinear = true;

    stripe: any;
    elements: StripeElements | undefined;
    cardNumber: StripeCardNumberElement | undefined;
    cardExpiry: StripeCardExpiryElement | undefined;
    cardCvc: StripeCardCvcElement | undefined;

    type: string;
    signUpImage: string;
    subscriptionUserImage: string;

    isFormValid: boolean = false;
    isCardNumberValid: boolean = false;
    isCardExpiryValid: boolean = false;
    isCardCvcValid: boolean = false;

    couponPromotionCodeStripe: CouponsDto;
    couponPromotionCodeUser: string = "";
    couponPromotionCodeId: string = "";
    
    packageUserAmount: number = 0;
    subscriptionUserAmount: number = 0;
    totalAmountToPaid: number = 0;

    activeCoupons: CouponsDto[] = [];
    activePrices: StripePriceDto[] = [];

    constructor(
        injector: Injector,
        private _accountService: AccountServiceProxy,
        private _router: Router,
        private _loginService: LoginService,
        private _dialog: MatDialog,
        private _couponsService: CouponsServiceProxy,
        private _priceStripeService: PriceStripeServiceProxy,
    ) {
        super(injector);
    }

    async ngOnInit() {
        document.body.classList.remove('login-page');
        document.body.classList.add('login-page-paid');

        this.type = '1';
        
        this.signUpImage = 'assets/images/signup/packageUser.png';
        this.subscriptionUserImage = 'assets/images/signup/subscriptionUser.png';
        
        this.stripe = await loadStripe(AppConsts.stripePublicKey);
        this.elements = this.stripe.elements();

        const style = {
        base: {
            color: '#32325d',
            fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
            fontSmoothing: 'antialiased',
            fontSize: '16px',
            '::placeholder': {
            color: '#aab7c4',
            },
        },
        invalid: {
            color: '#fa755a',
            iconColor: '#fa755a',
        },
        };

        this.cardNumber = this.elements.create('cardNumber', { style });
        this.cardExpiry = this.elements.create('cardExpiry', { style });
        this.cardCvc = this.elements.create('cardCvc', { style });

        this.cardNumber.mount('#card-number');
        this.cardExpiry.mount('#card-expiry');
        this.cardCvc.mount('#card-cvc');

        this.cardNumber.on('focus', () => this.addFocusClass('card-number'));
        this.cardNumber.on('blur', () => this.removeFocusClass('card-number'));
        this.cardExpiry.on('focus', () => this.addFocusClass('card-expiry'));
        this.cardExpiry.on('blur', () => this.removeFocusClass('card-expiry'));
        this.cardCvc.on('focus', () => this.addFocusClass('card-cvc'));
        this.cardCvc.on('blur', () => this.removeFocusClass('card-cvc'));

        this.cardNumber.on('change', (event) => this.handleChange(event, 'cardNumber'));
        this.cardExpiry.on('change', (event) => this.handleChange(event, 'cardExpiry'));
        this.cardCvc.on('change', (event) => this.handleChange(event, 'cardCvc'));
        await this.getActiveCoupons();
        await this.getActivePrices();
    }

    async getActiveCoupons() {
        this.activeCoupons = await this._couponsService.getAllActive().toPromise();
        console.log(this.activeCoupons);
    }

    async getActivePrices() {
        this.activePrices = await this._priceStripeService.getAllActivePrices().toPromise();
        this.activePrices.map((price) => {
            if (price.type == 'one_time') {
                this.packageUserAmount = price.unitAmount ?? 0;
            } else if (price.type == 'recurring'){
                this.subscriptionUserAmount = price.unitAmount ?? 0;
            }
        });
        this.totalAmountToPaid = (this.packageUserAmount + this.subscriptionUserAmount) / 100;
    }

    onCouponInput(event: Event) {
        const inputElement = event.target as HTMLInputElement;
        this.couponPromotionCodeUser = inputElement.value;

        if (this.activeCoupons.length > 0) {
            const coupon = this.activeCoupons.find((coupon) => coupon.promotionCodeName === this.couponPromotionCodeUser);
            if (coupon != undefined) {
                this.totalAmountToPaid = ((this.packageUserAmount - (this.packageUserAmount*coupon.percentOff / 100)) + this.subscriptionUserAmount) / 100;
                this.couponPromotionCodeId = coupon.promotionCodeId;
                return;
            }
        }        
        this.totalAmountToPaid = (this.packageUserAmount + this.subscriptionUserAmount) / 100;
        this.couponPromotionCodeId = '';
    }

    getFormattedTotalAmount(): string {
        return `CAD ${this.totalAmountToPaid}`;
    }

    handleChange(event: any, fieldType: string) {
        if (fieldType === 'cardNumber') {
          this.isCardNumberValid = event.complete;
        } else if (fieldType === 'cardExpiry') {
          this.isCardExpiryValid = event.complete;
        } else if (fieldType === 'cardCvc') {
          this.isCardCvcValid = event.complete;
        }
        this.isFormValid = this.isCardNumberValid && this.isCardExpiryValid && this.isCardCvcValid;
    }

    back(): void {
        this._router.navigate(['/login']);
    }

    async save(form: NgForm, paymentMethodToAddPackageUser: AddPaymentMethodDto, paymentMethodToAddSubscriptionUser: AddPaymentMethodDto) {
        try {
            this.saving = true;

            let paymentSubscriptionTypeSelected = PaymentSubscriptionType._0;
            if (this.type == '1') {
                paymentSubscriptionTypeSelected = PaymentSubscriptionType._1;
            } else if (this.type == '2') {
                paymentSubscriptionTypeSelected = PaymentSubscriptionType._2;
            }

            const registerInput: RegisterPaidUserDto = new RegisterPaidUserDto({
                    registerInputToAdd: this.model,
                    paymentMethodToAddPackageUser: paymentMethodToAddPackageUser,
                    paymentMethodToAddSubscriptionUser: paymentMethodToAddSubscriptionUser,
                    paymentSubscriptionTypeSelected: paymentSubscriptionTypeSelected,
                    promotionCode: this.couponPromotionCodeId
            });

            let result = await this._accountService.registerPaidUser(registerInput).toPromise();
            if (result.canLogin) {
                    // Authenticate
                    this._loginService.authenticateModel.userNameOrEmailAddress = this.model.userName;
                    this._loginService.authenticateModel.password = this.model.password;
                    this._loginService.authenticate(() => {
                        this.saving = false;
                    });
            } else {
                this.saving = false;
            }
        } catch (e) {
            this.saving = false;
        }
    }

    update($event){        
        this.agreement = $event;
    }

    openEndUserDialog(): void {       
        let EndUserDialog;
    
        let dialogConfig = {
            panelClass: 'container',
            maxWidth: window.innerWidth < 768 ? '99vw' : '65vw',
            minHeight: '30vh',
            maxHeight: '80vh',
            position: {
                top: '15vh'
            },        
            disableClose: false,
            hasBackdrop: true          
        };
        EndUserDialog = this._dialog.open(LpEndUserDialogComponent, dialogConfig);
    }

    addFocusClass(id: string) {
        const element = document.getElementById(id);
        if (element) {
          element.classList.add('stripe-element--focus');
        }
      }
    
    // Remover clase de foco
    removeFocusClass(id: string) {
        const element = document.getElementById(id);
        if (element) {
            element.classList.remove('stripe-element--focus');
        }
    }

    async onSubmit(form: NgForm) {
        if (!this.stripe || !this.elements || !this.cardNumber) {
          return;
        }

        this.saving = true;
    
        const { paymentMethod: paymentMethodToAddPackageUser, error: errorToAddPackageUser } = await this.stripe.createPaymentMethod({
          type: 'card',
          card: this.cardNumber,
          billing_details: {
            name: `${this.model.name} ${this.model.surname}`,
            email: this.model.emailAddress,
          },
        });

        const { paymentMethod: paymentMethodToAddSubscriptionUser, error: errorToAddSubscriptionUser } = await this.stripe.createPaymentMethod({
            type: 'card',
            card: this.cardNumber,
            billing_details: {
              name: `${this.model.name} ${this.model.surname}`,
              email: this.model.emailAddress,
            },
          });
    
        if (errorToAddPackageUser || errorToAddSubscriptionUser) {
            this.saving = false;
        } else {
            const addPaymentMethodToAddPackageUser: AddPaymentMethodDto = new AddPaymentMethodDto({
                id: undefined,
                brand: paymentMethodToAddPackageUser.card.brand,
                country: paymentMethodToAddPackageUser.card.country,
                last4: paymentMethodToAddPackageUser.card.last4,
                stripePaymentMethodId: paymentMethodToAddPackageUser.id,
                type: paymentMethodToAddPackageUser.type,
                userId: undefined,
                user: undefined,
                tenantId: undefined,
            });

            const addPaymentMethodToAddSubscriptionUser: AddPaymentMethodDto = new AddPaymentMethodDto({
                id: undefined,
                brand: paymentMethodToAddSubscriptionUser.card.brand,
                country: paymentMethodToAddSubscriptionUser.card.country,
                last4: paymentMethodToAddSubscriptionUser.card.last4,
                stripePaymentMethodId: paymentMethodToAddSubscriptionUser.id,
                type: paymentMethodToAddSubscriptionUser.type,
                userId: undefined,
                user: undefined,
                tenantId: undefined,
            });
            await this.save(form, addPaymentMethodToAddPackageUser, addPaymentMethodToAddSubscriptionUser);
        }
    }
}
