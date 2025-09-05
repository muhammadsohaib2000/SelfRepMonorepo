import { MatSelectCountryModule } from '@angular-material-extensions/select-country';
import { CommonModule } from '@angular/common';
import { HttpClientJsonpModule, HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AboutComponent } from '@app/about/about.component';
import { HomeComponent } from '@app/home/home.component';
import { OnlineSupportComponent } from '@app/online-support/online-support.component';
import { HeaderThemeSlideToggleComponent } from '@app/layout/header-theme-slide-toggle/header-theme-slide-toggle.component';
import { RightSideBarComponent } from '@app/layout/right-sidebar.component';
import { SideBarFooterComponent } from '@app/layout/sidebar-footer.component';
import { SideBarNavComponent } from '@app/layout/sidebar-nav.component';
import { SideBarUserAreaComponent } from '@app/layout/sidebar-user-area.component';
import { TopBarLanguageSwitchComponent } from '@app/layout/topbar-languageswitch.component';
import { TopBarComponent } from '@app/layout/topbar.component';
import { RoleDetailComponent } from '@app/roles/role-detail/role-detail.component';
import { RolesComponent } from '@app/roles/roles.component';
import { TenantDetailComponent } from '@app/tenants/tenant-detail/tenant-detail.component';
import { TenantsComponent } from '@app/tenants/tenants.component';
import { CreateTaskDialogComponent } from '@app/todo/create-task/create-task-dialog.component';
import { EditTaskDialogComponent } from '@app/todo/edit-task/edit-task-dialog.component';
import { TodoComponent } from '@app/todo/todo.component';
import { UsersComponent } from '@app/users/users.component';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { SharedModule } from '@shared/shared.module';
import { AbpModule } from 'abp-ng2-module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { ImageCropperModule } from 'ngx-image-cropper';
import { NgxPaginationModule } from 'ngx-pagination';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { GlobalSettingsDialogComponent } from './global-settings/global-settings.component';
import { ColumnComponent } from './layout/columnt-title.component';
import { SidebarService } from './layout/service/sidebar.service';
import { SidebarNavItemComponent } from './layout/sidebar-nav-item/sidebar-nav-item.component';
import { ImageCropperDialogComponent } from './settings/image-cropper/image-cropper-dialog.component';
import { SettingsComponent } from './settings/settings.component';
import { ChangeImageComponent } from './users/change-image/change-image.component';
import { ChangePasswordComponent } from './users/change-password/change-password.component';
import { EditUserComponent } from './users/edit-user/edit-user.component';
import { ResetPasswordDialogComponent } from './users/reset-password/reset-password.component';
import { UserDetailComponent } from './users/user-detail/user-detail.component';
import { PaymentComponent } from './payment/payment.component';
import { DocumentsComponent } from './documents/documents.component';
import { RemindersComponent } from './reminders/reminders.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { PlaygroundComponent } from './playground/playground.component';
import { ProfileComponent } from './profile/profile.component';
import { CreateProfileDialogComponent } from './profile/create-profile/create-profile-dialog/create-profile-dialog.component';
import { EditProfileDialogComponent } from './profile/edit-profile/edit-profile-dialog/edit-profile-dialog.component';
import { InitialWizardComponent } from './initial-wizard/initial-wizard.component';
import { FormsComponent } from './forms/forms.component';
import { FormsFinancialExpensesComponent } from './forms/financial/expenses/forms-financial-expenses.component';
import { FormsFinancialEarnersComponent } from './forms/financial/earners/forms-financial-earners.component';
import { FormsFinancialAssetsComponent } from './forms/financial/assets/forms-financial-assets.component';
import { FormsFinancialIncomeComponent } from './forms/financial/income/forms-financial-income.component';
import { CustomerGeneralInformationComponent } from './questions/customer-general-information/customer-general-information.component';
import { CustomerAddressInformationComponent } from './questions/customer-address-information/customer-address-information.component';
import { CustomerExspouseInformationComponent } from './questions/customer-exspouse-information/customer-exspouse-information.component';
import { CustomerFormerSpouseComponent } from './questions/customer-former-spouse/customer-former-spouse.component';
import { UserGeneralInformationComponent } from './settings/user-general-information/user-general-information.component';
import { CustomerChildInformationComponent } from './questions/customer-child-information/customer-child-information.component';
import { ItemChildComponent } from './questions/customer-child-information/item-child/item-child.component';
import { CustomerPreviousCourtInformationComponent } from './questions/customer-previous-court-information/customer-previous-court-information.component';
import { CustomerEmploymentInformationComponent } from './questions/customer-employment-information/customer-employment-information.component';
import { CustomerRespondentEmploymentInformationComponent } from './questions/customer-respondent-employment-information/customer-respondent-employment-information.component';
import { QuestionFooterComponent } from './questions/question-footer/question-footer.component';
import { ItemExSpouseComponent } from './questions/customer-exspouse-information/item-ex-spouse/item-ex-spouse.component';
import { DocManagerComponent } from './doc-manager/doc-manager.component';
import { AddDocumentComponent } from './doc-manager/add-document/add-document.component';
import { EditDocumentComponent } from './doc-manager/edit-document/edit-document.component';
import { FormsManagementComponent } from './forms-management/forms-management.component';
import { ItemUserComponent } from './forms-management/item-user/item-user.component';
import { PreviewGeneralInformationComponent } from './forms-management/preview-general-information/preview-general-information.component';
import { PreviewAddressInformationComponent } from './forms-management/preview-address-information/preview-address-information.component';
import { PreviewExspouseInformationComponent } from './forms-management/preview-exspouse-information/preview-exspouse-information.component';
import { PreviewRespondentInfoComponent } from './forms-management/preview-respondent-info/preview-respondent-info.component';
import { FormDetailsComponent } from './forms-management/form-details/form-details.component';
import { PreviewChildrenInformationComponent } from './forms-management/preview-children-information/preview-children-information.component';
import { PreviewEmploymentInformationComponent } from './forms-management/preview-employment-information/preview-employment-information.component';
import { PreviewPreviousInformationComponent } from './forms-management/preview-previous-information/preview-previous-information.component';
import { OpenDocumentComponent } from './doc-manager/open-document/open-document.component';
import { ChildSupportCalculatorComponent } from './child-support-calc/child-support-calc.component';
import { ChildComponent } from './child-support-calc/child/child.component';
import { PaymentSubscriptionComponent } from './payment-subscription/payment-subscription.component';
import { PaymentSubscriptionLogsComponent } from './payment-subscription-logs/payment-subscription-logs.component';
import { TextMaskModule } from 'angular2-text-mask';
import { SupportVideoComponent } from './support-video/support-video.component';
import { VideoFormComponent } from './support-video/video-form/video-form.component';
import { FileInputComponent } from './storage-management/file-input/file-input.component';
import { ExpensesMonthlyAutomaticDeductionsComponent } from './questions/finance/expenses/expenses-monthly-automatic-deductions/expenses-monthly-automatic-deductions.component';
import { ExpensesChildCareComponent } from './questions/finance/expenses/expenses-child-care/expenses-child-care.component';
import { ExpensesHousingComponent } from './questions/finance/expenses/expenses-housing/expenses-housing.component';
import { ExpensesTransportationComponent } from './questions/finance/expenses/expenses-transportation/expenses-transportation.component';
import { ExpensesUtilitiesComponent } from './questions/finance/expenses/expenses-utilities/expenses-utilities.component';
import { ExpensesHealthComponent } from './questions/finance/expenses/expenses-health/expenses-health.component';
import { ExpensesHouseholdComponent } from './questions/finance/expenses/expenses-household/expenses-household.component';
import { ExpensesPersonalExpensesComponent } from './questions/finance/expenses/expenses-personal-expenses/expenses-personal-expenses.component';
import { ExpensesOtherExpensesComponent } from './questions/finance/expenses/expenses-other-expenses/expenses-other-expenses.component';
import { OtherIncomeEarnersComponent } from './questions/finance/other-income-earners/other-income-earners.component';
import { AssetsInOutOfOntarioComponent } from './questions/finance/assets/assets-inout-ontario/assets-inout-ontario.component';
import { AssetsLandComponent } from './questions/finance/assets/assets-land/assets-land.component';
import { AssetsHouseholdAndVehiclesComponent } from './questions/finance/assets/assets-household-and-vehicles/assets-household-and-vehicles.component';
import { AssetsBankAccountComponent } from './questions/finance/assets/assets-bank-account/assets-bank-account.component';
import { AssetsBusinessComponent } from './questions/finance/assets/assets-business/assets-business.component';
import { AssetsMoneyOwedComponent } from './questions/finance/assets/assets-money-owed/assets-money-owed.component';
import { IncomeInformationComponent } from './questions/finance/income/income-information/income-information.component';
import { ProofOfIncomeComponent } from './questions/finance/income/proof-of-income/proof-of-income.component';
import { RequiredDocumentsComponent } from './questions/finance/income/required-documents/required-documents.component';
import { AssetsOtherPropertyComponent } from './questions/finance/assets/assets-other-property/assets-other-property.component';
import { ItemPropertyComponent } from './questions/finance/assets/assets-land/item-property/item-property.component';
import { ItemHouseholdAndVehiclesDetailComponent } from './questions/finance/assets/assets-household-and-vehicles/item-household-and-vehicles-detail/item-household-and-vehicles-detail.component';
import { ItemBankAccountDetailComponent } from './questions/finance/assets/assets-bank-account/item-bank-account-detail/item-bank-account-detail.component';
import { ItemBusinessDetailComponent } from './questions/finance/assets/assets-business/item-business-detail/item-business-detail.component';
import { ItemMoneyOwedDetailComponent } from './questions/finance/assets/assets-money-owed/item-money-owed-detail/item-money-owed-detail.component';
import { ItemOtherPropertyDetailComponent } from './questions/finance/assets/assets-other-property/item-other-property-detail/item-other-property-detail.component';
import { ItemIncomeSourceComponent } from './questions/finance/income/income-information/item-income-source/item-income-source.component';
import { ItemOtherBenefitComponent } from './questions/finance/income/income-information/item-other-benefit/item-other-benefit.component';
import { ItemProofOfIncomeComponent } from './questions/finance/income/proof-of-income/item-proof-of-income/item-proof-of-income.component';
import { ItemRequiredDocumentsComponent } from './questions/finance/income/required-documents/item-required-documents/item-required-documents.component';
import { FormsFinancialLiabilitiesComponent } from './forms/financial/liabilities/forms-financial-liabilities.component';
import { ItemLiabilitiesDetailComponent } from './questions/finance/liabilities/item-liabilities-detail/item-liabilities-detail.component';
import { LiabilitiesComponent } from './questions/finance/liabilities/liabilities.component';
import { FormsFinancialLiabilitiesOnMarriageComponent } from './forms/financial/liabilities-on-marriage/forms-financial-liabilities-on-marriage.component';
import { ItemLiabilitiesOnMarriageDetailComponent } from './questions/finance/liabilities-on-marriage/item-liabilities-on-marriage-detail/item-liabilities-on-marriage-detail.component';
import { LiabilitiesOnMarriageComponent } from './questions/finance/liabilities-on-marriage/liabilities-on-marriage.component';
import { FormsFinancialExcludedPropertiesComponent } from './forms/financial/excluded-properties/forms-financial-excluded-properties.component';
import { ItemExcludedPropertiesDetailComponent } from './questions/finance/excluded-properties/item-excluded-properties-detail/item-excluded-properties-detail.component';
import { ExcludedPropertiesComponent } from './questions/finance/excluded-properties/excluded-properties.component';
import { FormsFinancialDisposedPropertyComponent } from './forms/financial/disposed-property/forms-financial-disposed-property.component';
import { FormsFinancialFamilyLawComponent } from './forms/financial/family-law/forms-financial-family-law.component';
import { ItemDisposedPropertyDetailComponent } from './questions/finance/disposed-property/item-disposed-property-detail/item-disposed-property-detail.component';
import { DisposedPropertyComponent } from './questions/finance/disposed-property/disposed-property.component';
import { ChatComponent } from './chat/chat/chat.component';
import { CourtComponent } from './judicial-court/court.component';
import { CourtDetailComponent } from './judicial-court/court-detail/court-detail.component';
import { CouponManagerComponent } from './coupon-manager/coupon-manager.component';
import { AddCouponComponent } from './coupon-manager/add-coupon/add-coupon.component';
import { EditCouponComponent } from './coupon-manager/edit-coupon/edit-coupon.component';
import { SubscriptionCheckoutComponent } from './subscription-checkout/subscription-checkout.component';
import { ItemPersonalExpensesComponent } from './questions/finance/expenses/expenses-personal-expenses/item-personal-expenses/item-personal-expenses.component';
import { ItemChildCareComponent } from './questions/finance/expenses/expenses-child-care/item-child-care/item-child-care.component';
import { ItemHealthComponent } from './questions/finance/expenses/expenses-health/item-health/item-health.component';
import { ItemHouseholdComponent } from './questions/finance/expenses/expenses-household/item-household/item-household.component';
import { ItemHousingComponent } from './questions/finance/expenses/expenses-housing/item-housing/item-housing.component';
import { ItemMonthlyAutomaticDeductionsComponent } from './questions/finance/expenses/expenses-monthly-automatic-deductions/item-monthly-automatic-deductions/item-monthly-automatic-deductions.component';
import { ItemOtherExpensesComponent } from './questions/finance/expenses/expenses-other-expenses/item-other-expenses/item-other-expenses.component';
import { ItemTransportationComponent } from './questions/finance/expenses/expenses-transportation/item-transportation/item-transportation.component';
import { ItemUtilitiesComponent } from './questions/finance/expenses/expenses-utilities/item-utilities/item-utilities.component';
import { FamilyLawComponent } from './questions/finance/family-law/family-law.component';
import { ItemLastIncomeComponent } from './questions/finance/income/income-information/item-last-income/item-last-income.component';
import { FormsFinancialChildSupportComponent } from './forms/financial/child-support/forms-financial-child-support.component';
import { ChildSupportComponent } from './questions/finance/child-support/child-support.component';
import { ChildSupportDecisionComponent } from './questions/finance/child-support/child-support-decision/child-support-decision.component';
import { ItemChildExpenseComponent } from './questions/finance/child-support/child-support-expense/child-support-expense.component';
import { FormsClaimComponent } from './forms/financial/claim/claim.component';
import { ClaimComponent } from './questions/finance/claim/claim.component';
import { FormsClaimDivorceComponent } from './forms/financial/claim-divorce/claim-divorce.component';
import { ClaimDivorceComponent } from './questions/finance/claim-divorce/claim-divorce.component';
import { EndUserComponent } from './end-user/end-user.component';
import { HelpSupportVideoComponent } from './help/support-video/support-video.component';
import { STEPPER_GLOBAL_OPTIONS } from '@angular/cdk/stepper';
import { LawyersComponent } from './lawyers/lawyers.component';
import { LawyersFormComponent } from './lawyers/lawyers-form/lawyers-form.component';
import { LayoutModule } from '@angular/cdk/layout';

@NgModule({
    declarations: [
        OnlineSupportComponent,
        ItemDisposedPropertyDetailComponent,
        DisposedPropertyComponent,
        FamilyLawComponent,
        FormsFinancialDisposedPropertyComponent,
        FormsFinancialFamilyLawComponent,
        ItemLiabilitiesOnMarriageDetailComponent,
        ItemExcludedPropertiesDetailComponent,
        ExcludedPropertiesComponent,
        FormsFinancialExcludedPropertiesComponent,
        ItemLiabilitiesDetailComponent,
        LiabilitiesComponent,
        FormsFinancialLiabilitiesComponent,
        LiabilitiesOnMarriageComponent,
        FormsFinancialLiabilitiesOnMarriageComponent,
        ItemRequiredDocumentsComponent,
        RequiredDocumentsComponent,
        ItemProofOfIncomeComponent,
        ProofOfIncomeComponent,
        ItemIncomeSourceComponent,
        ItemOtherBenefitComponent,
        IncomeInformationComponent,
        FormsFinancialIncomeComponent,
        AssetsOtherPropertyComponent,
        ItemOtherPropertyDetailComponent,
        AssetsMoneyOwedComponent,
        ItemMoneyOwedDetailComponent,
        AssetsBusinessComponent,
        ItemBusinessDetailComponent,
        AssetsBankAccountComponent,
        ItemBankAccountDetailComponent,
        AssetsHouseholdAndVehiclesComponent,
        ItemPropertyComponent,
        ItemHouseholdAndVehiclesDetailComponent,
        AboutComponent,
        AppComponent,
        ChangeImageComponent,
        ChangePasswordComponent,
        EditUserComponent,
        ColumnComponent,
        CreateTaskDialogComponent,
        EditTaskDialogComponent,
        GlobalSettingsDialogComponent,
        HomeComponent,
        ImageCropperDialogComponent,
        ResetPasswordDialogComponent,
        RightSideBarComponent,
        RolesComponent,
        RoleDetailComponent,
        SettingsComponent,
        SideBarFooterComponent,
        SideBarNavComponent,
        SidebarNavItemComponent,
        SideBarUserAreaComponent,
        TenantsComponent,
        TenantDetailComponent,
        TodoComponent,
        TopBarComponent,
        TopBarLanguageSwitchComponent,
        UsersComponent,
        UserDetailComponent,
        HeaderThemeSlideToggleComponent,
        ProfileComponent,
        CreateProfileDialogComponent,
        EditProfileDialogComponent,
        InitialWizardComponent,
        FormsComponent,
        FormsFinancialExpensesComponent,
        FormsFinancialEarnersComponent,
        FormsFinancialAssetsComponent,
        CustomerGeneralInformationComponent,
        CustomerAddressInformationComponent,
        CustomerExspouseInformationComponent,
        CustomerFormerSpouseComponent,
        UserGeneralInformationComponent,
        CustomerChildInformationComponent,
        ItemChildComponent,
        CustomerPreviousCourtInformationComponent,
        CustomerPreviousCourtInformationComponent,
        ExpensesMonthlyAutomaticDeductionsComponent,
        ExpensesChildCareComponent,
        ExpensesHousingComponent,
        ExpensesTransportationComponent,
        ExpensesUtilitiesComponent,
        ExpensesHealthComponent,
        ExpensesHouseholdComponent,
        ExpensesPersonalExpensesComponent,
        ExpensesOtherExpensesComponent,
        OtherIncomeEarnersComponent,
        CustomerEmploymentInformationComponent,
        CustomerRespondentEmploymentInformationComponent,
        QuestionFooterComponent,
        ItemExSpouseComponent,
        DocManagerComponent,
        AddDocumentComponent,
        EditDocumentComponent,
        OpenDocumentComponent,
        EditDocumentComponent,
        FormsManagementComponent,
        ItemUserComponent,
        PreviewGeneralInformationComponent,
        PreviewAddressInformationComponent,
        PreviewExspouseInformationComponent,
        PreviewRespondentInfoComponent,
        FormDetailsComponent,
        PreviewChildrenInformationComponent,
        PreviewEmploymentInformationComponent,
        PreviewPreviousInformationComponent,
        ChildSupportCalculatorComponent,
        ChildComponent,
        QuestionFooterComponent,
        PaymentSubscriptionComponent,
        PaymentSubscriptionLogsComponent,
        PaymentComponent,
        SupportVideoComponent,
        VideoFormComponent,
        FileInputComponent,
        AssetsInOutOfOntarioComponent,
        AssetsLandComponent,
        NotificationsComponent,
        ChatComponent,
        CourtComponent,
        CourtDetailComponent,
        CouponManagerComponent,
        AddCouponComponent,
        EditCouponComponent,
        SubscriptionCheckoutComponent,
		ItemPersonalExpensesComponent,
        ItemChildCareComponent,
        ItemHealthComponent,
        ItemHouseholdComponent,
        ItemHousingComponent,
        ItemMonthlyAutomaticDeductionsComponent,
        ItemOtherExpensesComponent,
        ItemTransportationComponent,
        ItemUtilitiesComponent,
        ItemLastIncomeComponent,
        FormsFinancialChildSupportComponent,
        ChildSupportComponent,
        ChildSupportDecisionComponent,
        ItemChildExpenseComponent,
        FormsClaimComponent,
        ClaimComponent,
        FormsClaimDivorceComponent,
        ClaimDivorceComponent,
        EndUserComponent,
        HelpSupportVideoComponent,
        LawyersComponent,
        LawyersFormComponent
   ],
    imports: [
        AbpModule,
        AppRoutingModule,
        CommonModule,
        FormsModule,
        HttpClientJsonpModule,
        HttpClientModule,
        ImageCropperModule,
        MatSelectCountryModule.forRoot('en'),
        ModalModule.forRoot(),
        NgxPaginationModule,
        ReactiveFormsModule,
        ServiceProxyModule,
        SharedModule,
        TextMaskModule,
        LayoutModule,
    ],
    providers: [
        SidebarService,
        {
          provide: STEPPER_GLOBAL_OPTIONS,
          useValue: {
            displayDefaultIndicatorType: false
          }
        }
      ],    bootstrap: [
        AppComponent
    ]
})
export class AppModule {
}
