using System;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Configuration;
using Abp.Domain.Repositories;
using Abp.Runtime.Session;
using Abp.UI;
using Abp.Zero.Configuration;
using Microsoft.AspNetCore.Identity;
using SelfRep.Authorization.Accounts.Dto;
using SelfRep.Authorization.Users;
using SelfRep.Message;
using SelfRep.Models.CouponSubscriptions;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Users.Dto;

namespace SelfRep.Authorization.Accounts
{
    public class AccountAppService : SelfRepAppServiceBase, IAccountAppService
    {
        // from: http://regexlib.com/REDetails.aspx?regexp_id=1923
        public const string PasswordRegex = "(?=^.{8,}$)(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?!.*\\s)[0-9a-zA-Z!@#$%^&*()]*$";

        private readonly UserRegistrationManager _userRegistrationManager;
        private readonly UserManager _userManager;
        private readonly AppClient _appClient;
        private readonly IPaymentIntentAppService _paymentIntentAppService;
        private readonly IRepository<Coupons, long> _couponRepository;
        private readonly IPaymentCustomerAppService _paymentCustomerAppService;


        public AccountAppService(
            UserManager userManager,
            AppClient appClient,
            UserRegistrationManager userRegistrationManager,
            IPaymentIntentAppService paymentIntentAppService,
            IRepository<Coupons, long> couponRepository,
            IPaymentCustomerAppService paymentCustomerAppService)
        {
            _userRegistrationManager = userRegistrationManager;
            _userManager = userManager;
             _appClient = appClient;
            _paymentIntentAppService = paymentIntentAppService;
            _couponRepository = couponRepository;
            _paymentCustomerAppService = paymentCustomerAppService;
        }

        public async Task<IsTenantAvailableOutput> IsTenantAvailable(IsTenantAvailableInput input)
        {
            var tenant = await TenantManager.FindByTenancyNameAsync(input.TenancyName);
            if (tenant == null)
            {
                return new IsTenantAvailableOutput(TenantAvailabilityState.NotFound);
            }

            if (!tenant.IsActive)
            {
                return new IsTenantAvailableOutput(TenantAvailabilityState.InActive);
            }

            return new IsTenantAvailableOutput(TenantAvailabilityState.Available, tenant.Id);
        }

        public async Task<RegisterOutput> Register(RegisterInput input)
        {
            var user = await _userRegistrationManager.RegisterAsync(
                input.Name,
                input.Surname,
                input.EmailAddress,
                input.UserName,
                input.Password,
                true // Assumed email address is always confirmed. Change this if you want to implement email confirmation.
            );

            var isEmailConfirmationRequiredForLogin = await SettingManager.GetSettingValueAsync<bool>(AbpZeroSettingNames.UserManagement.IsEmailConfirmationRequiredForLogin);

            //await _appClient.NotifyWelcomeEmail(user);
            await _appClient.NotifySignUpEmail(user);

            return new RegisterOutput
            {
                CanLogin = user.IsActive && (user.IsEmailConfirmed || !isEmailConfirmationRequiredForLogin)
            };
        }

        public async Task<RegisterOutput> RegisterPaidUserAsync(RegisterPaidUserDto input)
        {
            using (var uow = UnitOfWorkManager.Begin(System.Transactions.TransactionScopeOption.RequiresNew))
            {
                try
                {
                    var user = await _userRegistrationManager.RegisterAsync(
                        input.RegisterInputToAdd.Name,
                        input.RegisterInputToAdd.Surname,
                        input.RegisterInputToAdd.EmailAddress,
                        input.RegisterInputToAdd.UserName,
                        input.RegisterInputToAdd.Password,
                        true // Assumed email address is always confirmed. Change this if you want to implement email confirmation.
                    );

                    #region For Package User
                    input.PaymentMethodToAddPackageUser.UserId = user.Id;
                    input.PaymentMethodToAddPackageUser.TenantId = user.TenantId;
                    // NOTE: Add Payment Method in local
                    var paymentMethodAdded = await _paymentIntentAppService.AddPaymentMethodAsync(input.PaymentMethodToAddPackageUser);
                    await CurrentUnitOfWork.SaveChangesAsync();

                    // NOTE: Add customer in Stripe
                    var customerToAdd = new AddCustomerDto()
                    {
                        Name = user.Name + " " + user.Surname,
                        Email = user.EmailAddress,
                        PaymentMethodId = paymentMethodAdded.StripePaymentMethodId,
                        PromotionCode = input.PromotionCode,
                        CardBrand = paymentMethodAdded.Brand,
                        CardCountry = paymentMethodAdded.Country,
                        CardLast4 = paymentMethodAdded.Last4,
                        UserId = user.Id,
                        TenantId = user.TenantId,
                    };
                    var customerAdded = await _paymentCustomerAppService.AddCustomerAsync(customerToAdd);
                    var promotionCode = await _couponRepository.FirstOrDefaultAsync(x => x.PromotionCodeId == input.PromotionCode);

                    int amount = 0;
                    int amountTotal = 0;
                    string currency = "cad";

                    amount = 19999;
                    amountTotal = amount;
                    if (promotionCode != null)
                    {
                        amount = (int)Math.Round((amount - (amount * (promotionCode.PercentOff ?? 0) / 100m)), MidpointRounding.AwayFromZero);
                    }

                    var processPaymentIntent = new ProcessPaymentIntentDto()
                    {
                        PaymentMethodId = paymentMethodAdded.Id,
                        PaymentMethod = ObjectMapper.Map<PaymentMethodDto>(paymentMethodAdded),
                        Amount = amount,
                        Currency = currency,
                        ReceiptEmail = user.EmailAddress,
                        UserId = user.Id,
                        TenantId = user.TenantId,
                        PaymentCustomerId = customerAdded != null ? customerAdded.Id : null,
                        PaymentCustomerStripeId = customerAdded != null ? customerAdded.CustomerId : null,
                        AmountTotal = amountTotal,
                    };

                    var paymentIntentPackageUser = await _paymentIntentAppService.ProcessPaymentIntent(processPaymentIntent);
                    #endregion

                    #region For Subscription User
                    try
                    {
                        input.PaymentMethodToAddSubscriptionUser.UserId = user.Id;
                        input.PaymentMethodToAddSubscriptionUser.TenantId = user.TenantId;
                        amount = 3999;
                        amountTotal = amount;

                        var paymentMethodAddedForSubscription = await _paymentIntentAppService.AddPaymentMethodAsync(input.PaymentMethodToAddSubscriptionUser);
                        await CurrentUnitOfWork.SaveChangesAsync();

                        // NOTE: Add customer in Stripe
                        var customerToAddForSubscription = new AddCustomerDto()
                        {
                            Name = user.Name + " " + user.Surname,
                            Email = user.EmailAddress,
                            PaymentMethodId = paymentMethodAddedForSubscription.StripePaymentMethodId,
                            PromotionCode = string.Empty,
                            CardBrand = paymentMethodAddedForSubscription.Brand,
                            CardCountry = paymentMethodAddedForSubscription.Country,
                            CardLast4 = paymentMethodAddedForSubscription.Last4,
                            UserId = user.Id,
                            TenantId = user.TenantId,
                        };
                        var customerAddedForSubscription = await _paymentCustomerAppService.AddCustomerAsync(customerToAddForSubscription);

                        var paymentIntentForSubscription = new AddPaymentIntentForSubscriptionDto()
                        {
                            PaymentMethodId = paymentMethodAdded.Id,
                            PaymentMethod = ObjectMapper.Map<PaymentMethodDto>(paymentMethodAdded),
                            Amount = amount,
                            Currency = currency,
                            UserId = user.Id,
                            TenantId = user.TenantId,
                            PaymentCustomerId = customerAddedForSubscription != null ? customerAddedForSubscription.Id : null,
                            PaymentCustomerStripeId = customerAddedForSubscription != null ? customerAddedForSubscription.CustomerId : null,
                            AmountTotal = amountTotal,
                        };

                        _ = await _paymentIntentAppService.ProcessPaymentIntentForSubscriptionAsync(paymentIntentForSubscription);

                    }
                    catch (Exception)
                    {
                        _ = await _paymentIntentAppService.RefundPaymentIntent(paymentIntentPackageUser.StripePaymentIntentId);
                        throw;
                    }
                    #endregion

                    await uow.CompleteAsync();

                    var isEmailConfirmationRequiredForLogin = await SettingManager.GetSettingValueAsync<bool>(AbpZeroSettingNames.UserManagement.IsEmailConfirmationRequiredForLogin);

                    return new RegisterOutput
                    {
                        CanLogin = user.IsActive && (user.IsEmailConfirmed || !isEmailConfirmationRequiredForLogin)
                    };
                }
                catch (Exception ex)
                {
                    throw new UserFriendlyException(ex.Message);
                }
            }
        }

        [AbpAuthorize]
        public async Task<bool> ChangePassword(ChangePasswordDto input)
        {
            await _userManager.InitializeOptionsAsync(AbpSession.TenantId);

            var user = await _userManager.FindByIdAsync(AbpSession.GetUserId().ToString());
            if (user == null)
            {
                throw new Exception("There is no current user!");
            }

            if (await _userManager.CheckPasswordAsync(user, input.CurrentPassword))
            {
                CheckErrors(await _userManager.ChangePasswordAsync(user, input.NewPassword));
            }
            else
            {
                CheckErrors(IdentityResult.Failed(new IdentityError
                {
                    Description = "Incorrect password."
                }));
            }

            return true;
        }

        [AbpAuthorize]
        public async Task<bool> CurrentIsInRoleAsync(string role)
        {
            var result = false;
            var user = await _userManager.FindByIdAsync(AbpSession.GetUserId().ToString());
            if (user != null)
            {
                result = await _userManager.IsInRoleAsync(user, role);
            }
            return result;
        }
    }
}

