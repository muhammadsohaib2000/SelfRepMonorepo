namespace SelfRep.Stripe.Connector.Dtos.Products
{
    public class StripePriceDto
    {
        public string Id { get; set; }
        public long? UnitAmount { get; set; }
        public string Currency { get; set; }
        public bool Active { get; set; }
        public string Type { get; set; }
    }
}
