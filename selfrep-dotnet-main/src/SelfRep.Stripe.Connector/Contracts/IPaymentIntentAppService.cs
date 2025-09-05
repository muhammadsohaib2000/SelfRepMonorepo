using Abp.Application.Services;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Contracts
{
    public interface IPaymentIntentAppService : IApplicationService
    {
        Task<PaymentMethod> AddPaymentMethodAsync(AddPaymentMethodDto input);
        Task<PaymentIntent> AddPaymentIntentAsync(AddPaymentIntentDto input);
        Task<ProcessPaymentIntentResultDto> ProcessPaymentIntent(ProcessPaymentIntentDto input);
        Task<ProcessPaymentIntentResultDto> ProcessPaymentIntentForSubscriptionAsync(AddPaymentIntentForSubscriptionDto input);
        Task<bool> RefundPaymentIntent(string stripePaymentIntentId);
    }
}
