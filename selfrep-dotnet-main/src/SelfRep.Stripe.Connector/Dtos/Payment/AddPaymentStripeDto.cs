namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    public class AddPaymentStripeDto
    {
        public StripeCardDto? Card { get; set; }
        public string? Description { get; set; }
        public string? Currency { get; set; }
        public long Amount { get; set; }
    }
}

