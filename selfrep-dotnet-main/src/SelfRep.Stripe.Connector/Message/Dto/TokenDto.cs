using Newtonsoft.Json.Linq;
namespace SelfRep.Stripe.Connector.Message.Dto
{
    public class TokenStripeDto
    {
        private static readonly TimeSpan Threshold = new(23, 59, 0); // abp -> 24h
        public TokenStripeDto(string json)
        {
            JObject jObject = JObject.Parse(json);
            AccessToken = jObject["result"]["accessToken"].ToString();
            EncryptedAccessToken = jObject["result"]["encryptedAccessToken"].ToString();
            UserId = jObject["result"]["userId"].ToString();
            ExpireInSeconds = int.Parse(jObject["result"]["expireInSeconds"].ToString());
            Expires = DateTime.UtcNow.AddSeconds(ExpireInSeconds);
        }
        public string AccessToken { get; }
        public string? EncryptedAccessToken { get; }
        public string UserId { get; }
        public int ExpireInSeconds { get; }
        public DateTime Expires { get; }
        public bool Expired => (Expires - DateTime.UtcNow).TotalSeconds <= Threshold.TotalSeconds;
    }
}

