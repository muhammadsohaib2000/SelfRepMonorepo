using Abp.AspNetCore.Mvc.Controllers;
using Abp.Domain.Repositories;
using Abp.UI;
using Abp.Web.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Checkout;
using StripeSdk = Stripe;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;
using SelfRep.Stripe.Connector.Dtos.Coupon;
using Stripe.Checkout;
using Stripe;
using SelfRep.Stripe.Connector.Message;
using SelfRep.Authorization.Users;
using Abp.Domain.Uow;

namespace SelfRep.Stripe.Connector.Application;

public class UsersSubscriptionsAppService : AbpController, IUsersSubscriptionsAppService
{
    private readonly IConfiguration _configuration;
    private readonly IRepository<Models.Payment.Subscription, long> _subscriptionRepository;
    private readonly AppClientStripe _appClient;
    private readonly UserManager _userManager;
    private readonly IRepository<User, long> _userRepository;


    public UsersSubscriptionsAppService(
        IConfiguration configuration,IRepository<Models.Payment.Subscription, long> subscriptionRepository,
        AppClientStripe appClient,
        UserManager userManager, IRepository<User, long> userRepository)
    {
        _configuration = configuration;
        _subscriptionRepository = subscriptionRepository;
        _appClient = appClient;
        _userManager = userManager;
        _userRepository = userRepository;
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    [DontWrapResult(WrapOnError = false, WrapOnSuccess = false, LogError = true)]
    [HttpPost]
    public async Task<IActionResult> WebHook()
    {
        try
        {
            var jsonString = await new StreamReader(HttpContext.Request.Body).ReadToEndAsync();

            var stripeEvent = StripeSdk.EventUtility.ConstructEvent(jsonString,
                Request.Headers["Stripe-Signature"], _configuration["StripeSettings:EndpointSecret"], throwOnApiVersionMismatch: false);

            if (stripeEvent.Type == StripeSdk.Events.CheckoutSessionCompleted)
            {
                JObject json = JObject.Parse(jsonString);
                string metadataJson = json["data"]!["object"]!["metadata"]!.ToString();
                MetadataDto metadata = JsonConvert.DeserializeObject<MetadataDto>(metadataJson);

                DateTime endTime = metadata!.Type == "OneTime" ? DateTime.Now.AddDays(1).AddYears(1) : DateTime.Now.AddDays(1).AddMonths(1);
                
                var subscription = new Models.Payment.Subscription()
                {
                    BeginDate = DateTime.Now,
                    EndDate =  endTime,
                    Type = metadata!.Type,
                    UserId = long.Parse(metadata!.UserId),
                    TenantId = string.IsNullOrEmpty(metadata!.TenantId) ? null : int.Parse(metadata!.TenantId),
                    CreationTime = DateTime.Now,
                    EventId = json["id"]!.ToString(),
                    ChechoutId = json["data"]!["object"]!["id"]!.ToString(),
                    PriceId = metadata!.PriceId,
                    CustomerId = json["data"]!["object"]!["customer"]!.ToString(),
                    SubscriptionId = json["data"]!["object"]!["subscription"]!.ToString(),
                    AmountTotal = float.Parse(json["data"]!["object"]!["amount_total"]!.ToString()) / 100f,
                    AmountSubtotal = float.Parse(json["data"]!["object"]!["amount_subtotal"]!.ToString()) / 100f,  
                    AmountDiscount = float.Parse(json["data"]!["object"]!["total_details"]!["amount_discount"]!.ToString()) / 100f,
                    CreatorUserId = long.Parse(metadata!.UserId),
                };

                subscription = await _subscriptionRepository.InsertAsync(subscription);
                await CurrentUnitOfWork.SaveChangesAsync();

                if (subscription.Type!.ToLower().Equals("onetime", StringComparison.Ordinal))
                {
                    using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                    {
                        var user = await _userRepository.FirstOrDefaultAsync(subscription.UserId);
                        if (user != null)
                        {
                            await _appClient.NotifyPaid399Emaill(user);
                        }
                    }
                }
            }

            return Ok();
        }
        catch (StripeSdk.StripeException)
        {
            return BadRequest();
        }
    }

    public async Task<string> Checkout(UsersSubscriptionCheckoutDto input)
    {
        var baseUrlClient = _configuration["App:ClientRootAddress"];
        StripeSdk.StripeConfiguration.ApiKey = _configuration["StripeSettings:SecretKey"];
        
        string price = input.TypeSubscription switch
        {
            "OneTime" => _configuration["StripeSettings:OneTimePrice"] ?? string.Empty,
            "Monthly" => _configuration["StripeSettings:MonthlyPrice"] ?? string.Empty,
            _ => string.Empty
        };

        string mode = input.TypeSubscription == "OneTime" ? "payment" : "subscription";
        
        var options = new StripeSdk.Checkout.SessionCreateOptions
        {
            Mode = mode,
            PaymentMethodTypes = new List<string>() { "card" },
            LineItems = new List<StripeSdk.Checkout.SessionLineItemOptions>
            {
                new StripeSdk.Checkout.SessionLineItemOptions
                {
                    Price = price,
                    Quantity = 1,
                },
            },
            SuccessUrl = $"{baseUrlClient}app/subscription/success",
            CancelUrl = $"{baseUrlClient}app/payment-subscription",
            Metadata = new Dictionary<string, string>
            {
                { "userId", AbpSession.UserId.ToString() ?? string.Empty },
                { "priceId", price },
                { "type", input.TypeSubscription },
                { "tenantId", AbpSession.TenantId.ToString() ?? string.Empty }
            },
        };
        
        if (!string.IsNullOrEmpty(input.PromotionCode))
        {
            string coupon = await GetCouponFromPromotionCode(input.PromotionCode);

            if (string.IsNullOrEmpty(coupon))
            {
                throw new UserFriendlyException("Incorrect discount coupon code");
            }

            options.Discounts = new List<SessionDiscountOptions>
            {
                new SessionDiscountOptions
                {
                    Coupon = coupon,
                },
            };
        }
        
        var service = new StripeSdk.Checkout.SessionService();
        var session = await service.CreateAsync(options);
        return session.Url;
    }

    private async Task<string> GetCouponFromPromotionCode(string promotionCode)
    {
        StripeSdk.StripeConfiguration.ApiKey = _configuration["StripeSettings:SecretKey"];

        var options = new PromotionCodeListOptions { Limit = 3 };
        var service = new PromotionCodeService();
        StripeList<PromotionCode> promotionCodes = await service.ListAsync(options);

        return promotionCodes
        .Where(item => item.Code == promotionCode)
        .Select(item => item.Coupon.Id)
        .FirstOrDefault() ?? string.Empty;
    }

    [ApiExplorerSettings(IgnoreApi = true)]
    [HttpGet]
    public async Task<List<CouponPromotionCodeDto>> GetCouponPromotionCode()
    {
        StripeSdk.StripeConfiguration.ApiKey = _configuration["StripeSettings:SecretKey"];

        var options = new PromotionCodeListOptions { Limit = 1000 };
        var service = new PromotionCodeService();
        StripeList<PromotionCode> promotionCodes = await service.ListAsync(options);

        List<CouponPromotionCodeDto> coupons = new List<CouponPromotionCodeDto>();

        foreach (var item in promotionCodes)
        {
            coupons.Add(new CouponPromotionCodeDto()
            {
                PromotionCodeId = item.Id,
                PromotionCodeName = item.Code,
                MaxRedemptions = item.MaxRedemptions,
                TimesRedeemed = item.Coupon.TimesRedeemed,
                Active = item.Active,
                ExpiresAt = item.ExpiresAt,
                Created = item.Created,
                PercentOff = item.Coupon.PercentOff,
                AmountOff = item.Coupon.AmountOff,
                CouponId = item.Coupon.Id
            });
        }
        
        return coupons;
    }

    [UnitOfWork]
    public async Task GetSubscriptionAutoPayment()
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            StripeSdk.StripeConfiguration.ApiKey = _configuration["StripeSettings:SecretKey"];
            var invoiceService = new StripeSdk.InvoiceService();

            var localSubscriptions = await _subscriptionRepository.GetAllListAsync(x => x.Type == "Monthly");
            foreach (var subscription in localSubscriptions) 
            { 
                string subscriptionId = subscription.SubscriptionId ?? string.Empty;

                try
                {
                    if (!string.IsNullOrEmpty(subscriptionId)) 
                    { 
                        var subscriptionService = new StripeSdk.SubscriptionService();
                        var subscriptionStripe = subscriptionService.Get(subscriptionId);

                        var options = new StripeSdk.InvoiceListOptions
                        {
                            Subscription = subscriptionId
                        };

                        StripeSdk.StripeList<StripeSdk.Invoice> invoices = invoiceService.List(options);

                        if (invoices.Data.Count > 0)
                        {
                            foreach (var invoice in invoices.Data)
                            {
                                if (invoice.Paid)
                                {
                                    DateTime stripeSubscriptionDatePaid = invoice.Created;
                                    var invoiceUser = await _userManager.FindByEmailAsync(invoice.CustomerEmail);
                                    if (invoiceUser != null)
                                    {
                                        if (!localSubscriptions.Any(x => x.CreationTime.Date == stripeSubscriptionDatePaid.Date && x.UserId == invoiceUser.Id))
                                        {
                                            string paymentType = "Monthly";
                                            DateTime beginDate = stripeSubscriptionDatePaid.Date;
                                            DateTime endTime = beginDate.AddHours(23).AddMinutes(59).AddSeconds(59).AddDays(1).AddMonths(1);

                                            int amount = (int) invoice.AmountPaid;
                                            int amountTotal = amount;

                                            var subscriptionLocal = new Models.Payment.Subscription()
                                            {
                                                BeginDate = beginDate,
                                                EndDate = endTime,
                                                Type = paymentType,
                                                UserId = subscription.UserId,
                                                TenantId = subscription.TenantId,
                                                CreationTime = stripeSubscriptionDatePaid,
                                                EventId = string.Empty,
                                                ChechoutId = string.Empty,
                                                PriceId = subscription.PriceId ?? string.Empty,
                                                CustomerId = subscription.CustomerId,
                                                SubscriptionId = subscription.SubscriptionId,
                                                AmountTotal = amount / 100f,
                                                AmountSubtotal = amount / 100f,
                                                AmountDiscount = (amountTotal / 100f) - (amount / 100f),
                                                //CreatorUserId = null,
                                            };

                                            subscriptionLocal = await _subscriptionRepository.InsertAsync(subscriptionLocal);
                                            await CurrentUnitOfWork.SaveChangesAsync();
                                            localSubscriptions = await _subscriptionRepository.GetAllListAsync(x => x.Type == "Monthly");
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                catch (StripeException ex)
                {
                    Console.WriteLine(ex.Message);
                }
            }
        }
    }
}
