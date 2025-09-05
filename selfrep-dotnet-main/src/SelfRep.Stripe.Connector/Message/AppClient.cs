using System.Net.Http.Headers;
using System.Text;
using Abp.Application.Services;
using Abp.Authorization;
using Abp.Dependency;
using Abp.Domain.Uow;
using Microsoft.Extensions.Configuration;
using Newtonsoft.Json;
using SelfRep.Authorization;
using SelfRep.Authorization.Users;
using SelfRep.Stripe.Connector.Message.Dto;

namespace SelfRep.Stripe.Connector.Message
{
    public class AppClientStripe : ApplicationService, ITransientDependency, IAppClientStripe
    {
        #region AppClient Constructor & Util
        private static readonly HttpClient _httpClient = new HttpClient();
        private static string _baseUrl = string.Empty;
        private static TokenStripeDto? _accessToken;
        private readonly string _userName = SelfRepConsts.DefaultApiUserName;
        private readonly string _password = SelfRepConsts.DefaultApiPassword;
        private readonly IConfiguration _configuration;
        private readonly IUnitOfWorkManager _unitOfWorkManager;
        static AppClientStripe()
        {
            _accessToken = null!;
        }
        public AppClientStripe(
            IConfiguration configuration,
            IUnitOfWorkManager unitOfWorkManager)
        {
            _unitOfWorkManager = unitOfWorkManager;
            _configuration = configuration;
            _baseUrl = _configuration["App:ServerRootAddress"];
            LocalizationSourceName = SelfRepConsts.LocalizationSourceName;
        }
        #region Util & Cache Token
        [UnitOfWork]
        [AbpAuthorize(PermissionNames.Api_ClientUser)]
        private async Task<bool> Request(HttpMethod httpMethod, string requestUri)
        {
            try
            {
                using (var unitOfWork = _unitOfWorkManager.Begin())
                {
                    var accessToken = await GetAccessToken();
                    var data = JsonConvert.SerializeObject(new { });
                    var content = new StringContent(data, Encoding.UTF8, "application/json");
                    var request = new HttpRequestMessage(httpMethod, $"{_baseUrl}{requestUri}") { Content = content };
                    request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", accessToken.AccessToken);
                    using var response = await _httpClient.SendAsync(request, HttpCompletionOption.ResponseHeadersRead);
                    response.EnsureSuccessStatusCode();
                    await using var responseContentStream = await response.Content.ReadAsStreamAsync();
                    unitOfWork.Complete();
                    return response.StatusCode == System.Net.HttpStatusCode.OK;
                }
            }
            catch (Exception ex)
            {
                throw new Exception("Error: PostRequest ", ex);
            }
        }
        private async Task<TokenStripeDto> GetAccessToken()
        {
            if (_accessToken is { Expired: false })
            {
                return _accessToken;
            }
            _accessToken = await FetchToken();
            return _accessToken;
        }
        [UnitOfWork]
        private async Task<TokenStripeDto> FetchToken()
        {
            try
            {
                using (var unitOfWork = _unitOfWorkManager.Begin())
                {
                    //
                    // credentials
                    //
                    var data = JsonConvert.SerializeObject(new
                    {
                        userNameOrEmailAddress = _userName,
                        password = _password,
                        rememberClient = true,
                        twoFactorVerificationCode = "string"
                    });
                    var content = new StringContent(data, Encoding.UTF8, "application/json");
                    var request = new HttpRequestMessage(HttpMethod.Post, $"{_baseUrl}api/TokenAuth/Authenticate") { Content = content };
                    //
                    // request
                    //
                    using HttpResponseMessage response = await _httpClient.SendAsync(request, HttpCompletionOption.ResponseContentRead);
                    response.EnsureSuccessStatusCode();
                    //
                    // response
                    //
                    await using var responseContentStream = await response.Content.ReadAsStreamAsync();
                    char[] buffer;
                    using (var sr = new StreamReader(responseContentStream))
                    {
                        buffer = new char[(int)sr.BaseStream.Length];
                        await sr.ReadAsync(buffer, 0, (int)sr.BaseStream.Length);
                    }
                    var json = new string(buffer);
                    //
                    // build token object
                    //
                    var accessToken = new TokenStripeDto(json);
                    unitOfWork.Complete();
                    return accessToken ?? throw new Exception("Failed to deserialize access token");
                }
            }
            catch (Exception ex)
            {
                throw new Exception("Error: FetchToken ", ex);
            }
        }
        #endregion

        #endregion

        #region Subscriptions Emails
        // NOTE: On Sign up
        [UnitOfWork]
        public async Task<bool> NotifySignUpEmail(User user)
        {
            try
            {
                return await Request(HttpMethod.Post, $"api/Message/SendSignUpEmail?name={user.NormalizedUserName}&email={user.EmailAddress}");
            }
            catch (Exception ex)
            {
                throw new Exception("Error: NotifySignUpEmail ", ex);
            }
        }
        
        // NOTE: On Paid 199.99
        [UnitOfWork]
        public async Task<bool> NotifyPaid399Emaill(User user)
        {
            try
            {
                return await Request(HttpMethod.Post, $"api/Message/SendPaid399Email?name={user.NormalizedUserName}&email={user.EmailAddress}");
            }
            catch (Exception ex)
            {
                throw new Exception("Error: NotifyPaid399Emaill ", ex);
            }
        }

        // NOTE: After 2 weeks on Paid 199.99
        [UnitOfWork]
        public async Task<bool> NotifyTwoWeeksOfSubscriptionEmail()
        {
            try
            {
                return await Request(HttpMethod.Post, $"api/Message/SendNotifyTwoWeeksOfSubscriptionEmail");
            }
            catch (Exception ex)
            {
                throw new Exception("Error: NotifyTwoWeeksOfSubscriptionEmaill ", ex);
            }
        }        

        // NOTE: On cancel subscription
        [UnitOfWork]
        public async Task<bool> NotifyOnCancelSubscriptionEmail(User user)
        {
            try
            {
                return await Request(HttpMethod.Post, $"api/Message/SendOnCancelSubscriptionEmail?name={user.NormalizedUserName}&email={user.EmailAddress}");
            }
            catch (Exception ex)
            {
                throw new Exception("Error: NotifyOnCancelSubscriptionEmail ", ex);
            }
        }

        // NOTE: Notify end of subscription (5-7 days before end the subscription)
        [UnitOfWork]
        public async Task<bool> NotifyEndOfSubscriptionEmail()
        {
            try
            {
                return await Request(HttpMethod.Post, $"api/Message/SendNotifyEndOfSubscriptionEmail");
            }
            catch (Exception ex)
            {
                throw new Exception("Error: NotifyEndOfSubscriptionEmail ", ex);
            }
        }

        // NOTE: After 2 weeks on Notify end of subscription (7 days after end of subscription)
        [UnitOfWork]
        public async Task<bool> NotifyAfterEndedSubscriptionEmail()
        {
            try
            {
                return await Request(HttpMethod.Post, $"api/Message/SendNotifyAfterEndedSubscriptionEmail");
            }
            catch (Exception ex)
            {
                throw new Exception("Error: NotifyAfterEndedSubscriptionEmail ", ex);
            }
        }

        // NOTE: On Paid 19.99 (TODO: We need the email content for this part)
        #endregion
    }
}

