using Abp.Application.Services;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Models.Stripe;

namespace SelfRep.Stripe.Connector.Contracts
{
    public interface IPaymentStripeAppService : IAsyncCrudAppService<PaymentStripeDto, long, PagedPaymentStripeResultRequestDto, CreatePaymentStripeDto, CreatePaymentStripeDto>
    {
        Task<PaymentStripeDto> AddPaymentStripe(AddStripePayment input);
        Task<PaymentStripeDto> Pay(AddPaymentStripeDto input);
    }
}

