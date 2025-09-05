using SelfRep.Stripe.Connector.Models.Stripe;

namespace SelfRep.Stripe.Connector.Contracts
{
    public interface IStripeAppService
    {
        Task<StripeCustomer> AddStripeCustomerAsync(AddStripeCustomer customer, CancellationToken ct);
        Task<StripePayment> AddStripePaymentAsync(AddStripePayment payment, CancellationToken ct);
        Task<StripeCustomer> DeleteStripeCustomerAsync(DeleteStripeCustomer customer, CancellationToken ct);
    }
}
