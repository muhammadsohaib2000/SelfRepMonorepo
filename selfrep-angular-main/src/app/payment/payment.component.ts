import { Component, EventEmitter, Injector, OnInit, Output } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AppComponentBase } from '@shared/app-component-base';
import { StripeCardDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-payment',
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss']
})
export class PaymentComponent extends AppComponentBase implements OnInit {
  @Output() action = new EventEmitter<StripeCardDto>();
  stripeCard: StripeCardDto = new StripeCardDto();
  cardNumberMask: Array<string | RegExp>;
  cardNumberPlaceholder: string;
  monthMask: Array<string | RegExp>;
  monthPlaceholder: string;
  yearMask: Array<string | RegExp>;
  yearPlaceholder: string;
  cvcMask: Array<string | RegExp>;
  cvcPlaceholder: string;
  isAmexCard: boolean = false;
  stripeCardInformationForm: FormGroup;

  constructor(injector: Injector) { 
    super(injector);
  }

  ngOnInit(): void {     
    this.initForm();
    this.checkIfIsAmexCard(); 
  }

  checkIfIsAmexCard(): void {
    const cardNumberPrefix = this.stripeCard.cardNumber?.slice(0,2);
    this.isAmexCard = cardNumberPrefix == '34' || cardNumberPrefix == '37';
    if(this.isAmexCard) {
      this.cardNumberMask = [/[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/,' ',
      /[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/,' ',
      /[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/];
      this.cardNumberPlaceholder = '0000 000000 00000';
      this.monthMask = [/[0-1]/,/[0-9]/];
      this.monthPlaceholder = '00';
      this.yearMask = [/[0-9]/,/[0-9]/];
      this.yearPlaceholder = '00';
      this.cvcMask = [/[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/];
      this.cvcPlaceholder = '0000';
    }else {
      this.cardNumberMask = [/[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/,' ',
      /[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/,' ',
      /[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/,' ',
      /[0-9]/,/[0-9]/,/[0-9]/,/[0-9]/];
      this.cardNumberPlaceholder = '0000 0000 0000 0000';
      this.monthMask = [/[0-1]/,/[0-9]/];
      this.monthPlaceholder = '00';
      this.yearMask = [/[0-9]/,/[0-9]/];
      this.yearPlaceholder = '00';
      this.cvcMask = [/[0-9]/,/[0-9]/,/[0-9]/];
      this.cvcPlaceholder = '000';
    }
  }

  initForm(): void {
    this.stripeCardInformationForm = new FormGroup({
      name: new FormControl<string>({
        value: '', disabled: false,
      }, [Validators.required]),
      cardNumber: new FormControl<string>({
          value: '', disabled: false,
      }, [Validators.required, Validators.minLength(15)]),
      expirationMonth: new FormControl<number>({
          value: null, disabled: false,
      }, [Validators.required, , Validators.min(1), Validators.max(12)]),
      expirationYear: new FormControl<number>({
        value: null, disabled: false,
      }, [Validators.required, Validators.min(0), Validators.max(99)]),
      cvc: new FormControl<number>({
        value: null, disabled: false
      }, [Validators.required, Validators.minLength(3)]),      
    });
  }

  updateStripeCard(): void {
    this.stripeCard.name = this.stripeCardInformationForm.value.name;
    this.stripeCard.cardNumber = this.stripeCardInformationForm.value.cardNumber;
    this.stripeCard.expirationYear = this.stripeCardInformationForm.value.expirationYear;
    this.stripeCard.expirationMonth = this.stripeCardInformationForm.value.expirationMonth;
    this.stripeCard.cvc = this.stripeCardInformationForm.value.cvc;
    this.action.emit(this.stripeCard);
    this.checkIfIsAmexCard();
  }
}
