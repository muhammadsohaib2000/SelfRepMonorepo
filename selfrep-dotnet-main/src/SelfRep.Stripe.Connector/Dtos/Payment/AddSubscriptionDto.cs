namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    public class AddSubscriptionDto
    {
        public DateTime BeginDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string? Type { get; set; }
        public long? PaymentId { get; set; }
    }
}
