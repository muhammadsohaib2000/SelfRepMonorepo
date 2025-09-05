namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    public class ProcessPaymentIntentResultDto
    {
        public long paymentMethodId {  get; set; }
        public long PaymentIntentId { get; set; }
        public string NextAction { get; set; }
        public string StripePaymentIntentId { get; set; }
    }
}
