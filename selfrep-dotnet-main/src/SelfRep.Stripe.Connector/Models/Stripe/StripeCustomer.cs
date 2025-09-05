namespace SelfRep.Stripe.Connector.Models.Stripe
{
    public record StripeCustomer(
        string Name,
        string Email,
        string CustomerId,
        string CardBrand,
        string CardLast4,
        string CardCountry);
}
