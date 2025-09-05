using Abp.Application.Services;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using Abp.UI;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using SelfRep.Authorization.Users;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Message;
using SelfRep.Stripe.Connector.Models.Payment;
using StripeSdk = Stripe;

namespace SelfRep.Stripe.Connector.Application
{
    public class PaymentIntentAppService : ApplicationService, IPaymentIntentAppService
    {
        private readonly IConfiguration _configuration;
        private readonly IRepository<PaymentMethod, long> _paymentMethodRepository;
        private readonly IRepository<PaymentIntent, long> _repository;
        private readonly IRepository<Subscription, long> _subscriptionRepository;
        private readonly AppClientStripe _appClient;
        private readonly IRepository<User, long> _userRepository;
        public PaymentIntentAppService(IConfiguration configuration,
            IRepository<PaymentMethod, long> paymentMethodRepository,
            IRepository<PaymentIntent, long> repository,
            IRepository<Subscription, long> subscriptionRepository,
            AppClientStripe appClient,
            IRepository<User, long> userRepository)
        {
            _configuration = configuration;
            _paymentMethodRepository = paymentMethodRepository;
            _repository = repository;
            _subscriptionRepository = subscriptionRepository;
            _appClient = appClient;
            _userRepository = userRepository;
        }

        public async Task<PaymentMethod> AddPaymentMethodAsync(AddPaymentMethodDto input)
        {
            var paymentMethod = new PaymentMethod();
            ObjectMapper.Map(input, paymentMethod);
            paymentMethod = await _paymentMethodRepository.InsertAsync(paymentMethod);
            await CurrentUnitOfWork.SaveChangesAsync();
            return paymentMethod;
        }

        public async Task<PaymentIntent> AddPaymentIntentAsync(AddPaymentIntentDto input)
        {
            var paymentIntent = new PaymentIntent();
            ObjectMapper.Map(input, paymentIntent);
            paymentIntent = await _repository.InsertAsync(paymentIntent);
            await CurrentUnitOfWork.SaveChangesAsync();
            return paymentIntent;
        }

        public async Task<ProcessPaymentIntentResultDto> ProcessPaymentIntent(ProcessPaymentIntentDto input)
        {
            if (input.PaymentMethod != null)
            {
                var options = new StripeSdk.PaymentIntentCreateOptions
                {
                    Amount = input.Amount,
                    Currency = input.Currency,
                    PaymentMethod = input.PaymentMethod.StripePaymentMethodId,
                    ConfirmationMethod = "manual",
                    Confirm = true,
                    ReceiptEmail = input.ReceiptEmail,
                    Customer = input.PaymentCustomerStripeId,
                };

                var service = new StripeSdk.PaymentIntentService();
                var paymentIntent = service.Create(options);

                if (paymentIntent.Status != "requires_action" && paymentIntent.Status != "succeeded")
                {
                    throw new UserFriendlyException("Payment intent failed");
                }

                var result = await this.AddPaymentIntentAsync(new AddPaymentIntentDto()
                {
                    StripePaymentIntentId = paymentIntent.Id ?? string.Empty,
                    StripePaymentMethodId = input.PaymentMethod.StripePaymentMethodId ?? string.Empty,
                    PaymentMethodId = input.PaymentMethodId,
                    ClientSecret = paymentIntent.ClientSecret ?? string.Empty,
                    LatestCharge = paymentIntent.LatestChargeId ?? string.Empty,
                    NextAction = paymentIntent.Status == "requires_action" ? paymentIntent.NextAction?.RedirectToUrl?.Url ?? string.Empty : string.Empty,
                    ReceiptEmail = paymentIntent.ReceiptEmail ?? string.Empty,
                    Metadata = JsonConvert.SerializeObject(paymentIntent.Metadata),
                    Status = paymentIntent.Status ?? string.Empty,
                    Amount = paymentIntent.Amount.ToString(),
                    Currency = paymentIntent.Currency ?? string.Empty,
                    Description = paymentIntent.Description ?? string.Empty,
                    UserId = input.UserId,
                    TenantId = input.TenantId,
                    PaymentCustomerStripeId = input.PaymentCustomerStripeId,
                    PaymentCustomerId = input.PaymentCustomerId,
                });

                // Add subscription
                string paymentType = input.AmountTotal == 19999 ? "OneTime" : "Monthly";
                DateTime endTime = paymentType == "OneTime" ? DateTime.Now.AddDays(1).AddYears(1) : DateTime.Now.AddDays(1).AddMonths(1);

                var subscription = new Models.Payment.Subscription()
                {
                    BeginDate = DateTime.Now,
                    EndDate = endTime,
                    Type = paymentType,
                    UserId = (long) input.UserId,
                    TenantId = input.TenantId,
                    CreationTime = DateTime.Now,
                    EventId = string.Empty,
                    ChechoutId = string.Empty,
                    PriceId = string.Empty,
                    CustomerId = string.Empty,
                    SubscriptionId = string.Empty,
                    AmountTotal = input.AmountTotal / 100f,
                    AmountSubtotal = input.Amount / 100f,
                    AmountDiscount = (input.AmountTotal / 100f) - (input.Amount / 100f),
                    CreatorUserId = AbpSession.UserId ?? null,
                };

                subscription = await _subscriptionRepository.InsertAsync(subscription);
                await CurrentUnitOfWork.SaveChangesAsync();

                if (subscription.Type == "OneTime")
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

                return new ProcessPaymentIntentResultDto()
                {
                    paymentMethodId = input.PaymentMethodId,
                    PaymentIntentId = result.Id,
                    NextAction = result.NextAction,
                    StripePaymentIntentId = paymentIntent.Id ?? string.Empty
                };
            }
            else
            {
                throw new UserFriendlyException("Payment method not found");
            }
        }

        public async Task DeletePaymentByUserIdAsync(long userId)
        {
            var paymentIntent = await _repository.FirstOrDefaultAsync(x => x.UserId == userId);
            if (paymentIntent != null)
            {
                await _repository.DeleteAsync(paymentIntent.Id);
            }
            var paymentMethod = await _paymentMethodRepository.FirstOrDefaultAsync(x => x.UserId == userId);
            if (paymentMethod != null)
            {
                await _paymentMethodRepository.DeleteAsync(paymentMethod.Id);
            }
            await CurrentUnitOfWork.SaveChangesAsync();
        } 
        
        public async Task<ProcessPaymentIntentResultDto> ProcessPaymentIntentForSubscriptionAsync(AddPaymentIntentForSubscriptionDto input)
        {
            StripeSdk.StripeConfiguration.ApiKey = _configuration["StripeSettings:SecretKey"];
            string subscriptionUserPriceStripeId = _configuration["StripeSettings:MonthlyPrice"] ?? string.Empty;

            var subscriptionOptions = new StripeSdk.SubscriptionCreateOptions
            {
                Customer = input.PaymentCustomerStripeId != null ? input.PaymentCustomerStripeId : null,
                Items = new List<StripeSdk.SubscriptionItemOptions>
                        {
                            new StripeSdk.SubscriptionItemOptions
                            {
                                Price = subscriptionUserPriceStripeId ?? string.Empty,
                            },
                        },
                Expand = new List<string> { "latest_invoice.payment_intent" },
            };

            var subscriptionService = new StripeSdk.SubscriptionService();
            var subscription = subscriptionService.Create(subscriptionOptions);

            var paymentIntent = subscription.LatestInvoice.PaymentIntent;

            if (paymentIntent.Status != "requires_action" && paymentIntent.Status != "succeeded")
            {
                throw new UserFriendlyException("Payment intent failed");
            }

            var result = await this.AddPaymentIntentAsync(new AddPaymentIntentDto()
            {
                StripePaymentIntentId = paymentIntent.Id ?? string.Empty,
                StripePaymentMethodId = input.PaymentMethod.StripePaymentMethodId ?? string.Empty,
                PaymentMethodId = input.PaymentMethodId,
                ClientSecret = paymentIntent.ClientSecret ?? string.Empty,
                LatestCharge = paymentIntent.LatestChargeId ?? string.Empty,
                NextAction = paymentIntent.Status == "requires_action" ? paymentIntent.NextAction?.RedirectToUrl?.Url ?? string.Empty : string.Empty,
                ReceiptEmail = paymentIntent.ReceiptEmail ?? string.Empty,
                Metadata = JsonConvert.SerializeObject(paymentIntent.Metadata),
                Status = paymentIntent.Status ?? string.Empty,
                Amount = paymentIntent.Amount.ToString(),
                Currency = paymentIntent.Currency ?? string.Empty,
                Description = paymentIntent.Description ?? string.Empty,
                UserId = input.UserId,
                TenantId = input.TenantId,
                PaymentCustomerStripeId = input.PaymentCustomerStripeId,
                PaymentCustomerId = input.PaymentCustomerId,
            });

            // Add subscription
            string paymentType = input.AmountTotal == 19999 ? "OneTime" : "Monthly";
            DateTime endTime = paymentType == "OneTime" ? DateTime.Now.AddDays(1).AddYears(1) : DateTime.Now.AddDays(1).AddMonths(1);

            var subscriptionLocal = new Models.Payment.Subscription()
            {
                BeginDate = DateTime.Now,
                EndDate = endTime,
                Type = paymentType,
                UserId = (long)input.UserId,
                TenantId = input.TenantId,
                CreationTime = DateTime.Now,
                EventId = string.Empty,
                ChechoutId = string.Empty,
                PriceId = subscriptionUserPriceStripeId ?? string.Empty,
                CustomerId = subscription.CustomerId,
                SubscriptionId = subscription.Id,
                AmountTotal = input.AmountTotal / 100f,
                AmountSubtotal = input.Amount / 100f,
                AmountDiscount = (input.AmountTotal / 100f) - (input.Amount / 100f),
                CreatorUserId = AbpSession.UserId ?? null,
            };

            subscriptionLocal = await _subscriptionRepository.InsertAsync(subscriptionLocal);
            await CurrentUnitOfWork.SaveChangesAsync();

            return new ProcessPaymentIntentResultDto()
            {
                paymentMethodId = input.PaymentMethodId,
                PaymentIntentId = result.Id,
                NextAction = result.NextAction,
                StripePaymentIntentId = paymentIntent.Id ?? string.Empty
            };
        }
        public async Task<bool> RefundPaymentIntent(string stripePaymentIntentId)
        {
            try
            {
                var paymentIntentService = new StripeSdk.PaymentIntentService();
                var paymentIntent = await paymentIntentService.GetAsync(stripePaymentIntentId);

                if (paymentIntent.Status == "succeeded")
                {
                    var refundService = new StripeSdk.RefundService();
                    var refundOptions = new StripeSdk.RefundCreateOptions
                    {
                        PaymentIntent = paymentIntent.Id
                    };

                    var refund = await refundService.CreateAsync(refundOptions);

                    if (refund.Status == "succeeded")
                    {
                        return true;
                    }
                }
                return false;
            }
            catch (Exception)
            {
                return false;
            }
        }
    }

    public enum PaymentSubscriptionType
    {
        Free,
        PackageUser,
        SubscriptionUser
    }
}
