namespace SelfRep.Stripe.Connector.Dtos.Payment
{
    public class SubscriptionRangeDto
    {
        public long? Id { get; set; }
        public long? SubscriptionId { get; set; }
        public DateTime? BeginDate { get; set; }
        public DateTime? EndDate { get; set; }
        public string? Type { get; set; }
    }
}
