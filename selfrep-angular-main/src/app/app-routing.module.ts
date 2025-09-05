import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { RoleDetailComponent } from '@app/roles/role-detail/role-detail.component';
import { RolesComponent } from '@app/roles/roles.component';
import { TenantDetailComponent } from '@app/tenants/tenant-detail/tenant-detail.component';
import { TenantsComponent } from '@app/tenants/tenants.component';
import { AppRouteGuard } from '@shared/auth/auth-route-guard';
import { AboutComponent } from './about/about.component';
import { AppComponent } from './app.component';
import { HomeComponent } from './home/home.component';
import { OnlineSupportComponent } from './online-support/online-support.component';
import { SettingsComponent } from './settings/settings.component';
import { TodoComponent } from './todo/todo.component';
import { ChangeImageComponent } from './users/change-image/change-image.component';
import { ChangePasswordComponent } from './users/change-password/change-password.component';
import { UserDetailComponent } from './users/user-detail/user-detail.component';
import { UsersComponent } from './users/users.component';
import { ProfileComponent } from './profile/profile.component';
import { InitialWizardComponent } from './initial-wizard/initial-wizard.component';
import {FormsComponent} from "./forms/forms.component";
import { DocManagerComponent } from './doc-manager/doc-manager.component';
import {FormsManagementComponent} from "./forms-management/forms-management.component";
import { ChildSupportCalculatorComponent } from './child-support-calc/child-support-calc.component';
import { OpenDocumentComponent } from './doc-manager/open-document/open-document.component';
import { PaymentSubscriptionComponent } from './payment-subscription/payment-subscription.component';
import { PaymentSubscriptionLogsComponent } from './payment-subscription-logs/payment-subscription-logs.component';
import { SupportVideoComponent } from './support-video/support-video.component';
import { FormsFinancialExpensesComponent } from './forms/financial/expenses/forms-financial-expenses.component';
import { FormsFinancialEarnersComponent } from './forms/financial/earners/forms-financial-earners.component';
import { FormsFinancialAssetsComponent } from './forms/financial/assets/forms-financial-assets.component';
import { FormsFinancialIncomeComponent } from './forms/financial/income/forms-financial-income.component';
import { FormsFinancialLiabilitiesComponent } from './forms/financial/liabilities/forms-financial-liabilities.component';
import { FormsFinancialLiabilitiesOnMarriageComponent } from './forms/financial/liabilities-on-marriage/forms-financial-liabilities-on-marriage.component';
import { FormsFinancialExcludedPropertiesComponent } from './forms/financial/excluded-properties/forms-financial-excluded-properties.component';
import { FormsFinancialDisposedPropertyComponent } from './forms/financial/disposed-property/forms-financial-disposed-property.component';
import { ChatComponent } from './chat/chat/chat.component';
import { CourtComponent } from './judicial-court/court.component';
import { CourtDetailComponent } from './judicial-court/court-detail/court-detail.component';
import { CouponManagerComponent } from './coupon-manager/coupon-manager.component';
import { SubscriptionCheckoutComponent } from './subscription-checkout/subscription-checkout.component';
import { FormsFinancialFamilyLawComponent } from './forms/financial/family-law/forms-financial-family-law.component';
import { FormsFinancialChildSupportComponent } from './forms/financial/child-support/forms-financial-child-support.component';
import { FormsClaimComponent } from './forms/financial/claim/claim.component';
import { FormsClaimDivorceComponent } from './forms/financial/claim-divorce/claim-divorce.component';
import { EndUserComponent } from './end-user/end-user.component';
import { HelpSupportVideoComponent } from './help/support-video/support-video.component';
import { LawyersComponent } from './lawyers/lawyers.component';

@NgModule({
    imports: [
        RouterModule.forChild([
            {
                path: '',
                component: AppComponent,
                children: [
                    { path: '', redirectTo: 'home', pathMatch: 'full'},
                    { path: 'home', component: HomeComponent, canActivate: [AppRouteGuard] },
                    { path: 'online-support', component: OnlineSupportComponent, canActivate: [AppRouteGuard] },
                    { path: 'users', component: UsersComponent, data: { permission: 'Pages.Users' }, canActivate: [AppRouteGuard] },
                    { path: 'users/user-detail', component: UserDetailComponent, data: { permission: 'Pages.Users' }, canActivate: [AppRouteGuard] },
                    { path: 'roles', component: RolesComponent, data: { permission: 'Pages.Roles' }, canActivate: [AppRouteGuard] },
                    { path: 'roles/roles-detail', component: RoleDetailComponent, data: { permission: 'Pages.Roles' }, canActivate: [AppRouteGuard] },
                    { path: 'tenants', component: TenantsComponent, data: { permission: 'Pages.Tenants' }, canActivate: [AppRouteGuard] },
                    { path: 'tenants/tenants-detail', component: TenantDetailComponent, data: { permission: 'Pages.Tenants' }, canActivate: [AppRouteGuard] },
                    { path: 'settings', component: SettingsComponent, data: { permission: 'Pages.Settings' }, canActivate: [AppRouteGuard] },
                    { path: 'about', component: AboutComponent },
                    { path: 'end-user', component: EndUserComponent, canActivate: [AppRouteGuard] },
                    { path: 'update-password', component: ChangePasswordComponent },
                    { path: 'update-image', component: ChangeImageComponent },
                    { path: 'todo', component: TodoComponent, data: { permission: 'Pages.Tasks' } },
                    { path: 'profile', component: ProfileComponent, data: { permission: 'Pages.Profile' }},
                    { path: 'wizard', component: InitialWizardComponent },
					{ path: 'documents', component: DocManagerComponent, canActivate: [AppRouteGuard] },
                    { path: 'mydocuments', component: OpenDocumentComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/intake', component: FormsComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/expenses', component: FormsFinancialExpensesComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/earners', component: FormsFinancialEarnersComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/assets', component: FormsFinancialAssetsComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/income', component: FormsFinancialIncomeComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/liabilities', component: FormsFinancialLiabilitiesComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/disposed-property', component: FormsFinancialDisposedPropertyComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/liabilitie-on-marriage', component: FormsFinancialLiabilitiesOnMarriageComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/excluded-properties', component: FormsFinancialExcludedPropertiesComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/family-law', component: FormsFinancialFamilyLawComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/child-support', component: FormsFinancialChildSupportComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/claim', component: FormsClaimComponent, canActivate: [AppRouteGuard] },
                    { path: 'forms/financial/divorce', component: FormsClaimDivorceComponent, canActivate: [AppRouteGuard] },
                    { path: 'form-management', component: FormsManagementComponent, canActivate: [AppRouteGuard] },
                    { path: 'child-support-calculator', component: ChildSupportCalculatorComponent, canActivate: [AppRouteGuard] },
                    { path: 'payment-subscription', component: PaymentSubscriptionComponent, canActivate: [AppRouteGuard] },
                    { path: 'payment-subscription-logs', component: PaymentSubscriptionLogsComponent, canActivate: [AppRouteGuard] },
                    { path: 'manage/support-videos', component: SupportVideoComponent, canActivate: [AppRouteGuard] },
                    { path: 'chat', component: ChatComponent },
                    { path: 'chat/:id', component: ChatComponent },
                    { path: 'judicial/courts', component: CourtComponent, canActivate: [AppRouteGuard] },
                    { path: 'judicial/court-detail', component: CourtDetailComponent, canActivate: [AppRouteGuard]},
                    { path: 'coupons', component: CouponManagerComponent, canActivate: [AppRouteGuard] },
                    { path: 'subscription/success', component: SubscriptionCheckoutComponent, canActivate: [AppRouteGuard] },
                    { path: 'help/support-videos', component: HelpSupportVideoComponent, canActivate: [AppRouteGuard] },
                    { path: 'manage/lawyers', component: LawyersComponent, canActivate: [AppRouteGuard] },
                ]
            }
        ])
    ],
    exports: [RouterModule]
})
export class AppRoutingModule { }
