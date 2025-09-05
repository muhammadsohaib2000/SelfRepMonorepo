using Abp.Application.Services;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using Abp.Timing;
using Abp.UI;
using SelfRep.Authorization.Users;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Models.Payment;
using SelfRep.Stripe.Connector.Models.Stripe;

namespace SelfRep.Stripe.Connector.Application
{
    [AbpAuthorize]
    public class PaymentStripeAppService : AsyncCrudAppService<Payments, PaymentStripeDto, long, PagedPaymentStripeResultRequestDto, CreatePaymentStripeDto, CreatePaymentStripeDto>, IPaymentStripeAppService
    {
        private readonly IStripeAppService _stripeService;
        private readonly IRepository<User, long> _userRepository;
        private readonly IPaymentCustomerAppService _paymentCustomerService;

        public PaymentStripeAppService(
            IRepository<Payments, long> repository,
            IStripeAppService stripeService,
            IRepository<User, long> userRepository,
            IPaymentCustomerAppService paymentCustomerService
            ) : base(repository)
        {
            _stripeService = stripeService;
            _userRepository = userRepository;
            _paymentCustomerService = paymentCustomerService;
            LocalizationSourceName = SelfRepConsts.LocalizationSourceName;
        }
        protected override IQueryable<Payments> CreateFilteredQuery(PagedPaymentStripeResultRequestDto input)
        {
            long? UserId = AbpSession.UserId;

            var keyword = input?.Keyword?.ToLower();

            return Repository.GetAll()
                .Where(x => x.UserId == UserId)
                .WhereIf(!keyword.IsNullOrWhiteSpace(), x =>
                    x.PaymentStatus!.ToLower().Contains(keyword!) ||
                    x.Amount!.ToString().ToLower().Contains(keyword!)
                  );
        }

        protected override IQueryable<Payments> ApplySorting(IQueryable<Payments> query, PagedPaymentStripeResultRequestDto input)
        {
            switch (input.Sorting)
            {
                case "Amount":
                    return input.Descending ? query.OrderByDescending(x => x.Amount!.ToString().ToLower()) : query.OrderBy(x => x.Amount!.ToString().ToLower());
                case "PaymentDate":
                    return input.Descending ? query.OrderByDescending(x => x.PaymentDate) : query.OrderBy(x => x.PaymentDate);
                case "PaymentStatus":
                    return input.Descending ? query.OrderByDescending(x => x.PaymentStatus!.ToLower()) : query.OrderBy(x => x.PaymentStatus!.ToLower());
                default:
                    return query.OrderByDescending(x => x.PaymentDate);
            }
        }

        public async Task<PaymentStripeDto> AddPaymentStripe(AddStripePayment input)
        {
            long? UserId = this.AbpSession.UserId;

            if (UserId.HasValue == false)
            {
                throw new UnauthorizedAccessException();
            }

            var user = await _userRepository.FirstOrDefaultAsync(UserId.Value);

            var paymentResult = await _stripeService.AddStripePaymentAsync(input, CancellationToken.None);

            var payment = await Repository.InsertAsync(new Payments()
            {
                CustomerId = paymentResult.CustomerId,
                ReceiptEmail = paymentResult.ReceiptEmail,
                Description = paymentResult.Description,
                Currency = paymentResult.Currency,
                Amount = paymentResult.Amount,
                PaymentId = paymentResult.PaymentId,
                PaymentDate = Clock.Now.ToUniversalTime(),
                PaymentStatus = "Successful",
                PaymentNotes = "",
                UserId = (long)UserId,
                TenantId = this.AbpSession.TenantId
            });
            await CurrentUnitOfWork.SaveChangesAsync();

            return ObjectMapper.Map<PaymentStripeDto>(payment);
        }

        public async Task<PaymentStripeDto> Pay(AddPaymentStripeDto input)
        {
            try
            {
                long? UserId = this.AbpSession.UserId;

                if (UserId.HasValue == false)
                {
                    throw new UnauthorizedAccessException();
                }

                var user = await _userRepository.FirstOrDefaultAsync(UserId.Value);

                var customer = await _paymentCustomerService.AddPaymentProfile(input.Card!);

                var paymentConfiguration = new AddStripePayment(
                    customer.CustomerId!,
                    user.EmailAddress!,
                    input.Description!,
                    input.Currency!,
                    input.Amount
                );

                var payment = await this.AddPaymentStripe(paymentConfiguration);

                return ObjectMapper.Map<PaymentStripeDto>(payment);
            }
            catch (Exception ex)
            {
                string message = ex.Message;
                throw new UserFriendlyException(403, L("PaymentSubscriptionError"), message);
            }

        }

    }
}
