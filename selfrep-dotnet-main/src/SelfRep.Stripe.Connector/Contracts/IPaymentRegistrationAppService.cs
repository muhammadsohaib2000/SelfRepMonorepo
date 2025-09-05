using Abp.Application.Services;
using SelfRep.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Contracts
{
    public interface IPaymentRegistrationAppService : IApplicationService
    {
        Task<Registration?> AddRegistration(AddPaymentRegistrationDto input);
        Task<List<PaymentRegistrationDto>> GetAllRegistrationForUser();
        Task<bool> IsRegistered();
    }
}
