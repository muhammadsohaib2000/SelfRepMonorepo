import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { AbpHttpInterceptor } from 'abp-ng2-module';
import * as ApiServiceProxies from './service-proxies';
import { OtherClaimsServiceProxy } from './service-proxies';

@NgModule({
    providers: [
        ApiServiceProxies.RoleServiceProxy,
        ApiServiceProxies.SessionServiceProxy,
        ApiServiceProxies.TenantServiceProxy,
        ApiServiceProxies.UserServiceProxy,
        ApiServiceProxies.TokenAuthServiceProxy,
        ApiServiceProxies.AccountServiceProxy,
        ApiServiceProxies.ConfigurationServiceProxy,
        ApiServiceProxies.TodoTaskServiceProxy,
        ApiServiceProxies.ProfileServiceProxy,
        ApiServiceProxies.DocumentServiceProxy,
        ApiServiceProxies.GeneralInformationServiceProxy,
        ApiServiceProxies.MessageServiceProxy,
        ApiServiceProxies.AddressInformationServiceProxy,
        ApiServiceProxies.PreviousCourtInformationServiceProxy,
        ApiServiceProxies.ExSpouseInformationServiceProxy,
        ApiServiceProxies.SpouseInformationServiceProxy,
        ApiServiceProxies.ChildrenInformationServiceProxy,
        ApiServiceProxies.EmploymentInformationServiceProxy,
        ApiServiceProxies.ChildSupportCalculatorServiceProxy,
        ApiServiceProxies.PaymentStripeServiceProxy,
        ApiServiceProxies.SubscriptionServiceProxy,
        ApiServiceProxies.QuestionControlServiceProxy,
        ApiServiceProxies.SupportVideoServiceProxy,
        ApiServiceProxies.FileStorageServiceProxy,
        ApiServiceProxies.FinancialExpensesServiceProxy,
        ApiServiceProxies.AssetsServiceProxy,
        ApiServiceProxies.IncomeServiceProxy,
        ApiServiceProxies.UserDocumentServiceProxy,
        ApiServiceProxies.OtherIncomeEarnersServiceProxy,
        ApiServiceProxies.LiabilitiesServiceProxy,
        ApiServiceProxies.LiabilitiesOnMarriageServiceProxy,
        ApiServiceProxies.ExcludedPropertiesServiceProxy,
        ApiServiceProxies.DisposedPropertyServiceProxy,
        ApiServiceProxies.ConnectedUsersServiceProxy,
        ApiServiceProxies.ChatMessageServiceProxy,
        ApiServiceProxies.ChatGroupServiceProxy,
        ApiServiceProxies.ChatUsersServiceProxy,
        ApiServiceProxies.LegalProcessServiceProxy,
        ApiServiceProxies.CourtsServiceProxy,
        ApiServiceProxies.CouponsServiceProxy,
        ApiServiceProxies.UsersSubscriptionsServiceProxy,
        ApiServiceProxies.FamilyLawServiceProxy,
        ApiServiceProxies.ChildSupportServiceProxy,
        ApiServiceProxies.ClaimsServiceProxy,
        ApiServiceProxies.OtherClaimsServiceProxy,
        ApiServiceProxies.FamilyPropertyServiceProxy,
        ApiServiceProxies.DefenceServiceProxy,
        ApiServiceProxies.PaymentIntentServiceProxy,
        ApiServiceProxies.PriceStripeServiceProxy,
        ApiServiceProxies.LawyerServiceProxy,
        { provide: HTTP_INTERCEPTORS, useClass: AbpHttpInterceptor, multi: true }
    ]
})
export class ServiceProxyModule { }
