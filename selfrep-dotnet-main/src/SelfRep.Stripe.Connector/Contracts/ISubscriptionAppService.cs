using Abp.Application.Services;
using SelfRep.Stripe.Connector.Models.Payment;
using SelfRep.Stripe.Connector.Dtos.Payment;
using Abp.Application.Services.Dto;
using SelfRep.Authorization.Users;

namespace SelfRep.Stripe.Connector.Contracts
{
    public interface ISubscriptionAppService : IApplicationService
    {
        Task<Subscription?> AddSubscription(AddSubscriptionDto input);
        Task<PagedResultDto<SubscriptionDto>> GetAllSubscription(PagedAllSubscriptionResultRequestDto input);
        Task<SubscriptionDto?> GetByUserIdAsync(long userId);
        Task<SubscriptionRangeDto> GetLastUserSubscription();
        Task<SubscriptionRangeDto> CalculateRangeForNewSubscription(string NewSubscriptionType);
        Task<List<SubscriptionDto>> GetAllSubscribedUser();
        Task<int> GetMonthlySubscriptionCount(long userId);
        Task<bool> HaveActiveMonthlySubscription(long userId);
        Task<List<User>> GetUsersWithOneTimeSubscriptionEnded();
        Task<bool> SetExpiredSubscriptionAsync(long userId);
    }
}
