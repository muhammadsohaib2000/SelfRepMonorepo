using Abp.Application.Services;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Extensions;
using Abp.Linq.Extensions;
using SelfRep.Authorization.Users;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Models.Payment;
using SelfRep.Stripe.Connector.Models.Stripe;
using StripeSdk = Stripe;

namespace SelfRep.Stripe.Connector.Application
{
    public class PaymentCustomerAppService : AsyncCrudAppService<PaymentCustomer, PaymentCustomerDto, long, PagedPaymentCustomerResultRequestDto, CreatePaymentCustomerDto, CreatePaymentCustomerDto>, IPaymentCustomerAppService
    {
        private readonly IStripeAppService _stripeService;
        private readonly IRepository<User, long> _userRepository;
        public PaymentCustomerAppService(
            IRepository<PaymentCustomer, long> repository,
            IStripeAppService stripeService,
            IRepository<User, long> userRepository
            ) : base(repository)
        {
            _stripeService = stripeService;
            _userRepository = userRepository;
        }
        protected override IQueryable<PaymentCustomer> CreateFilteredQuery(PagedPaymentCustomerResultRequestDto input)
        {
            long? UserId = AbpSession.UserId;

            var keyword = input?.Keyword?.ToLower();

            return Repository.GetAll()
                .Where(x => x.UserId == UserId)
                .WhereIf(!keyword.IsNullOrWhiteSpace(), x =>
                    x.Name!.ToLower().Contains(keyword!) ||
                    x.CardBrand!.ToLower().Contains(keyword!) ||
                    x.CardLast4!.ToLower().Contains(keyword!) ||
                    x.CardCountry!.ToLower().Contains(keyword!)
                  );
        }

        protected override IQueryable<PaymentCustomer> ApplySorting(IQueryable<PaymentCustomer> query, PagedPaymentCustomerResultRequestDto input)
        {
            switch (input.Sorting)
            {
                case "Name":
                    return input.Descending ? query.OrderByDescending(x => x.Name!.ToLower()) : query.OrderBy(x => x.Name!.ToLower());
                case "CardBrand":
                    return input.Descending ? query.OrderByDescending(x => x.CardBrand!.ToLower()) : query.OrderBy(x => x.CardBrand!.ToLower());
                case "CardLast4Display":
                    return input.Descending ? query.OrderByDescending(x => x.CardLast4!.ToLower()) : query.OrderBy(x => x.CardLast4!.ToLower());
                case "CardCountry":
                    return input.Descending ? query.OrderByDescending(x => x.CardCountry!.ToLower()) : query.OrderBy(x => x.CardCountry!.ToLower());
                default:
                    return query.OrderBy(x => x.Name);
            }
        }

        public async Task<PaymentCustomerDto> AddPaymentProfile(StripeCardDto input)
        {
            long? UserId = this.AbpSession.UserId;

            if (UserId.HasValue == false)
            {
                throw new UnauthorizedAccessException();
            }

            var user = await _userRepository.FirstOrDefaultAsync(UserId.Value);

            AddStripeCustomer customer = new AddStripeCustomer(
                user.EmailAddress,
                user.FullName,
                new AddStripeCard(input.Name!, input.CardNumber!, input.ExpirationYear!, input.ExpirationMonth!, input.Cvc!)
            );

            StripeCustomer createdCustomer = await _stripeService.AddStripeCustomerAsync(
                customer,
                CancellationToken.None);

            var paymentCustomer = await this.CreateAsync(new CreatePaymentCustomerDto()
            {
                Name = createdCustomer.Name,
                Email = createdCustomer.Email,
                CustomerId = createdCustomer.CustomerId,
                CardBrand = createdCustomer.CardBrand,
                CardLast4 = createdCustomer.CardLast4,
                CardCountry = createdCustomer.CardCountry,
                UserId = (long)UserId,
                TenantId = AbpSession.TenantId
            });
            await CurrentUnitOfWork.SaveChangesAsync();
            return ObjectMapper.Map<PaymentCustomerDto>(paymentCustomer);
        }

        public async Task DeletePaymentProfile(long PaymentProfileId)
        {
            long? UserId = this.AbpSession.UserId;

            if (UserId.HasValue == false)
            {
                throw new UnauthorizedAccessException();
            }

            var user = await _userRepository.FirstOrDefaultAsync(UserId.Value);

            var paymentProfile = await Repository.FirstOrDefaultAsync(PaymentProfileId);

            if (paymentProfile is null)
            {
                throw new NullReferenceException();
            }

            if (paymentProfile.UserId != UserId)
            {
                throw new UnauthorizedAccessException();
            }

            await _stripeService.DeleteStripeCustomerAsync(new DeleteStripeCustomer(paymentProfile.CustomerId!), CancellationToken.None);

            await this.DeleteAsync(ObjectMapper.Map<PaymentCustomerDto>(paymentProfile));

            await CurrentUnitOfWork.SaveChangesAsync();
        }

        public async Task<PaymentCustomerDto> AddCustomerAsync(AddCustomerDto input)
        {
            var customerOptions = new StripeSdk.CustomerCreateOptions
            {
                Name = input.Name,
                Email = input.Email,
                PaymentMethod = input.PaymentMethodId,
                InvoiceSettings = new StripeSdk.CustomerInvoiceSettingsOptions
                {
                    DefaultPaymentMethod = input.PaymentMethodId,
                },
            };

            var customerService = new StripeSdk.CustomerService();
            var customer = await customerService.CreateAsync(customerOptions);

            if (!string.IsNullOrEmpty(input.PromotionCode))
            {
                var updateOptions = new StripeSdk.CustomerUpdateOptions
                {
                    PromotionCode = input.PromotionCode,
                };

                customer = await customerService.UpdateAsync(customer.Id, updateOptions);
            }

            var paymentCustomer = new PaymentCustomer()
            {
                Name = input.Name,
                Email = input.Email,
                CustomerId = customer.Id,
                CardBrand = input.CardBrand,
                CardLast4 = input.CardLast4,
                CardCountry = input.CardCountry,
                UserId = (long) input.UserId,
                TenantId = input.TenantId,
                PaymentMethodId = input.PaymentMethodId,
                PromotionCode = input.PromotionCode
            };

            paymentCustomer = await Repository.InsertAsync(paymentCustomer);
            await CurrentUnitOfWork.SaveChangesAsync();
            return ObjectMapper.Map<PaymentCustomerDto>(paymentCustomer);
        }
    }
}

