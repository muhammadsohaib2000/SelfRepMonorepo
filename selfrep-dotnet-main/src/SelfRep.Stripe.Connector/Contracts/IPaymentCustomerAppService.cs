using Abp.Application.Services;
using SelfRep.Stripe.Connector.Dtos.Payment;

namespace SelfRep.Stripe.Connector.Contracts
{
    public interface IPaymentCustomerAppService : IAsyncCrudAppService<PaymentCustomerDto, long, PagedPaymentCustomerResultRequestDto, CreatePaymentCustomerDto, CreatePaymentCustomerDto>
    {
        Task<PaymentCustomerDto> AddPaymentProfile(StripeCardDto input);
        Task DeletePaymentProfile(long PaymentProfileId);
        Task<PaymentCustomerDto> AddCustomerAsync(AddCustomerDto input);
    }
}

