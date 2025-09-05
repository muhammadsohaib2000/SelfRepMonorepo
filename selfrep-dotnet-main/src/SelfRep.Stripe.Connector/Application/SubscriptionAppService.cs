using System.Linq.Dynamic.Core;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using Abp.Extensions;
using Abp.Linq.Extensions;
using Abp.Timing;
using Abp.UI;
using Microsoft.EntityFrameworkCore;
using SelfRep.Authorization.Users;
using SelfRep.Redis;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Message;
using SelfRep.Stripe.Connector.Models.Payment;
using StripeSdk = Stripe;
using Microsoft.Extensions.Configuration;

namespace SelfRep.Stripe.Connector.Application
{
    public class SubscriptionAppService : ApplicationService, ISubscriptionAppService
    {
        private readonly IRepository<Models.Payment.Subscription, long> _subscriptionRepository;
        private readonly UserManager _userManager;
        private readonly AppClientStripe _appClient;
        private readonly IRepository<User, long> _userRepository;
        private readonly IRedisCacheService _redisCacheService;
        private readonly IConfiguration _configuration;

        public SubscriptionAppService(
            IRepository<Models.Payment.Subscription, long> subscriptionRepository,
            UserManager userManager,
            AppClientStripe appClient,
            IRepository<User, long> userRepository,
            IRedisCacheService redisCacheService,
            IConfiguration configuration
            )
        {
            this._subscriptionRepository = subscriptionRepository;
            this._userManager = userManager;
            this._appClient = appClient;
            this._userRepository = userRepository;
            _redisCacheService = redisCacheService;
            _configuration = configuration;
        }
        [UnitOfWork]
        public async Task<Subscription?> AddSubscription(AddSubscriptionDto input)
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }

            using (UnitOfWorkManager.Current.SetTenantId(AbpSession.TenantId))
            {
                var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.UserId == AbpSession.UserId);

                if (input.Type!.ToLower().Equals("unsubscribed", StringComparison.Ordinal))
                {
                    if (subscriptions.Count > 0)
                    {
                        if (subscriptions.Any(x => x.Type!.ToLower().Equals("unsubscribed", StringComparison.Ordinal)))
                        {
                            throw new UserFriendlyException("You already have this type of subscription");
                        }
                    }
                }

                var subscription = await _subscriptionRepository.InsertAsync(new Models.Payment.Subscription()
                {
                    BeginDate = input.BeginDate,
                    EndDate = input.EndDate,
                    Type = input.Type,
                    UserId = (long)AbpSession.UserId,
                    TenantId = AbpSession.TenantId,
                });
                return subscription;
            }
        }

        public async Task<PagedResultDto<SubscriptionDto>> GetAllSubscription(PagedAllSubscriptionResultRequestDto input)
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }

            bool isAdmin = await _userManager.IsAdminOrSuperAdminCurrentUser();

            var subcriptionsDto = this.ApplySortingAllSubscription(
                                    this.CreateFilteredQueryAllSubscription(isAdmin, input), input)
                                    .ToList();

            return new PagedResultDto<SubscriptionDto>(
                subcriptionsDto.Count,
                subcriptionsDto
                );
        }
        protected IQueryable<SubscriptionDto> CreateFilteredQueryAllSubscription(bool IsAdmin, PagedAllSubscriptionResultRequestDto input)
        {
            var keyword = input?.Keyword?.ToLower();

            var subscriptions = _subscriptionRepository.GetAllIncluding(x => x.User)
                                    .WhereIf(!IsAdmin, x => x.UserId == AbpSession.UserId)
                                    .WhereIf(IsAdmin, x => x.UserId != AbpSession.UserId)
                                    .WhereIf(!input!.Keyword.IsNullOrWhiteSpace(),
                                    x => x.Type!.ToLower().Contains(keyword!) ||
                                    x.User!.EmailAddress.ToLower().Contains(keyword!) ||
                                    x.AmountTotal!.ToString()!.ToLower().Contains(keyword!) ||
                                    x.AmountSubtotal!.ToString()!.ToLower().Contains(keyword!)
                                    ).ToList();
            var subcriptionsDto = new List<SubscriptionDto>();

            foreach (var item in subscriptions)
            {
                subcriptionsDto.Add(new SubscriptionDto()
                {
                    BeginDate = item.BeginDate,
                    EndDate = item.EndDate,
                    Type = item.Type,
                    ReceiptEmail = item.User!.EmailAddress,
                    Amount = item.Type!.Equals("Unsubscribed") ? 0 : item.AmountTotal ?? 0,
                    AmountSubtotal = item.Type!.Equals("Unsubscribed") ? 0 : item.AmountSubtotal ?? 0,
                    UserId = item.UserId,
                    TenantId = item.TenantId,
                    CreationTime = item.CreationTime
                });
            }
            return subcriptionsDto.AsQueryable();
        }
        protected IQueryable<SubscriptionDto> ApplySortingAllSubscription(IQueryable<SubscriptionDto> query, PagedAllSubscriptionResultRequestDto input)
        {
            switch (input.Sorting)
            {
                case "BeginDateDisplay":
                    return input.Descending ? query.OrderByDescending(x => x.BeginDate) : query.OrderBy(x => x.BeginDate);
                case "EndDateDisplay":
                    return input.Descending ? query.OrderByDescending(x => x.EndDate!) : query.OrderBy(x => x.EndDate!);
                case "Type":
                    return input.Descending ? query.OrderByDescending(x => x.Type!.ToLower()) : query.OrderBy(x => x.Type!.ToLower());
                case "ReceiptEmail":
                    return input.Descending ? query.OrderByDescending(x => x.ReceiptEmail!.ToLower()) : query.OrderBy(x => x.ReceiptEmail!.ToLower());
                case "AmountDisplay":
                    return input.Descending ? query.OrderByDescending(x => x.Amount) : query.OrderBy(x => x.Amount);
                case "amountPaidDisplay":
                    return input.Descending ? query.OrderByDescending(x => x.AmountSubtotal) : query.OrderBy(x => x.AmountSubtotal);
                default:
                    return query.OrderByDescending(x => x.CreationTime);
            }
        }
        [UnitOfWork]
        public async Task<SubscriptionDto?> GetByUserIdAsync(long userId)
        {
            List<string> otherParams = new List<string>();
            otherParams.Add("type");
            otherParams.Add(userId.ToString());

            var cacheData = await _redisCacheService.GetCacheAsync<SubscriptionDto>(new KeyParameters() { TableName = "Subscription", OtherParams = otherParams });
            //If so, then return the data from cache
            if (cacheData != null)
            {
                return cacheData;
            }

            Subscription? subscription = null;

            using (UnitOfWorkManager.Current.SetTenantId(AbpSession.TenantId))
            {
                var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.UserId == userId);

                subscription = subscriptions.OrderByDescending(x => x.Id).FirstOrDefault();
            }

            if (subscription != null)
            {
                //Set the Expiration Time according to case
                TimeSpan timeSpan = TimeSpan.FromHours(1);

                await _redisCacheService.SetCacheAsync<SubscriptionDto>(new KeyParameters() { TableName = "Subscription", OtherParams = otherParams }, ObjectMapper.Map<SubscriptionDto>(subscription), timeSpan);
            }

            return subscription == null ? null : ObjectMapper.Map<SubscriptionDto>(subscription);
        }

        public async Task<List<SubscriptionDto>> GetAllSubscribedUser()
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }

            List<string> otherParams = new List<string>();
            otherParams.Add("subscribed");
            otherParams.Add("ALL");

            var cacheData = await _redisCacheService.GetCacheAsync<List<SubscriptionDto>>(new KeyParameters() { TableName = "Subscription", OtherParams = otherParams });
            //If so, then return the data from cache
            if (cacheData != null)
            {
                return cacheData;
            }

            var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.EndDate >= DateTime.Now);

            if (subscriptions != null)
            {
                //Set the Expiration Time according to case
                TimeSpan timeSpan = TimeSpan.FromHours(1);

                await _redisCacheService.SetCacheAsync(new KeyParameters() { TableName = "Subscription", OtherParams = otherParams }, ObjectMapper.Map<List<SubscriptionDto>>(subscriptions.OrderByDescending(x => x.CreationTime)), timeSpan);
            }

            return ObjectMapper.Map<List<SubscriptionDto>>(subscriptions.OrderByDescending(x => x.CreationTime));
        }


        [UnitOfWork]
        public async Task<SubscriptionRangeDto> GetLastUserSubscription()
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }

            using (UnitOfWorkManager.Current.SetTenantId(AbpSession.TenantId))
            {
                SubscriptionRangeDto subscriptionRange;
                var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.UserId == AbpSession.UserId);

                switch (subscriptions.Count)
                {
                    case 0:
                        var subscriptionToAdd = new AddSubscriptionDto()
                        {
                            BeginDate = Clock.Now.ToUniversalTime(),
                            Type = "Unsubscribed"
                        };

                        var subcriptionAdded = await AddSubscription(subscriptionToAdd);

                        subscriptionRange = new SubscriptionRangeDto()
                        {
                            SubscriptionId = subcriptionAdded!.Id,
                            BeginDate = subcriptionAdded.BeginDate,
                            EndDate = subcriptionAdded.EndDate,
                            Type = subcriptionAdded.Type
                        };
                        break;
                    case 1:
                        subscriptionRange = new SubscriptionRangeDto()
                        {
                            SubscriptionId = subscriptions[0].Id,
                            BeginDate = subscriptions[0].BeginDate,
                            EndDate = subscriptions[0].EndDate,
                            Type = subscriptions[0].Type
                        };
                        break;
                    default:
                        //var subscription = subscriptions.OrderBy(x => x.CreationTime).Last();

                        var subscription = subscriptions.OrderBy(x => x.CreationTime).Where(s => s.EndDate > Clock.Now.ToUniversalTime()).Last();
                        
                        subscriptionRange = new SubscriptionRangeDto()
                        {
                            SubscriptionId = subscription.Id,
                            BeginDate = subscription.BeginDate,
                            EndDate = subscription.EndDate,
                            Type = subscription.Type
                        };
                        break;
                }
                return subscriptionRange;
            }

        }

        [UnitOfWork]
        public async Task<SubscriptionRangeDto> CalculateRangeForNewSubscription(string NewSubscriptionType)
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }

            using (UnitOfWorkManager.Current.SetTenantId(AbpSession.TenantId))
            {
                SubscriptionRangeDto subscriptionRange;

                var lastSubcription = await this.GetLastUserSubscription();

                DateTime today = Clock.Now.ToUniversalTime();

                //NOTE: if lastSubcription.BeginDate is null then the user don't have previous subscriptions
                if (lastSubcription.BeginDate is null)
                {
                    switch (NewSubscriptionType)
                    {
                        case "Unsubscribed":
                            subscriptionRange = new SubscriptionRangeDto()
                            {
                                BeginDate = today
                            };
                            break;
                        case "Monthly":
                            subscriptionRange = new SubscriptionRangeDto()
                            {
                                BeginDate = today,
                                EndDate = today.AddMonths(1)
                            };
                            break;
                        case "OneTime":
                            subscriptionRange = new SubscriptionRangeDto()
                            {
                                BeginDate = today
                            };
                            break;
                        default:
                            subscriptionRange = new SubscriptionRangeDto();
                            break;
                    }
                }
                else
                {
                    // NOTE: if the last subcription is free
                    if (lastSubcription.EndDate is null)
                    {
                        switch (NewSubscriptionType)
                        {
                            case "Unsubscribed":
                                subscriptionRange = new SubscriptionRangeDto()
                                {
                                    BeginDate = today
                                };
                                break;
                            case "Monthly":
                                subscriptionRange = new SubscriptionRangeDto()
                                {
                                    BeginDate = today,
                                    EndDate = today.AddMonths(1)
                                };
                                break;
                            case "OneTime":
                                subscriptionRange = new SubscriptionRangeDto()
                                {
                                    BeginDate = today
                                };
                                break;
                            default:
                                subscriptionRange = new SubscriptionRangeDto();
                                break;
                        }
                    }
                    else
                    {
                        // NOTE: if the last subcription is not free
                        switch (NewSubscriptionType)
                        {
                            case "Unsubscribed":
                                subscriptionRange = new SubscriptionRangeDto()
                                {
                                    BeginDate = lastSubcription.EndDate?.AddDays(1)
                                };
                                break;
                            case "Monthly":
                                subscriptionRange = new SubscriptionRangeDto()
                                {
                                    BeginDate = lastSubcription.EndDate?.AddDays(1),
                                    EndDate = lastSubcription.EndDate?.AddDays(1).AddMonths(1)
                                };
                                break;
                            case "OneTime":
                                subscriptionRange = new SubscriptionRangeDto()
                                {
                                    BeginDate = today
                                };
                                break;
                            default:
                                subscriptionRange = new SubscriptionRangeDto();
                                break;
                        }
                    }
                }
                return subscriptionRange;
            }

        }

        public async Task<int> GetMonthlySubscriptionCount(long userId)
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }

            var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.UserId == AbpSession.UserId && x.Type == "Monthly");

            return subscriptions.Count();
        }

        public async Task<List<SubscriptionDto>> GetAllEndedOneWeekSubscribedUser()
        {
            var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.BeginDate.Date == DateTime.Now.Date.AddMonths(-1));

            var latestSubscriptions = subscriptions
                .GroupBy(x => x.UserId)
                .Select(g => g.OrderByDescending(x => x.CreationTime).First())
                .ToList();

            return ObjectMapper.Map<List<SubscriptionDto>>(latestSubscriptions);
        }

        public async Task<List<SubscriptionDto>> GetAllTwoWeeksSubscribedUser()
        {
            var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.BeginDate.Date == DateTime.Now.Date.AddDays(-14));

            var latestSubscriptions = subscriptions
                .GroupBy(x => x.UserId)
                .Select(g => g.OrderByDescending(x => x.CreationTime).First())
                .ToList();

            return ObjectMapper.Map<List<SubscriptionDto>>(latestSubscriptions);
        }

        [UnitOfWork]
        public async Task<bool> CancelSubscription()
        {
            try
            {
                using (UnitOfWorkManager.Current.SetTenantId(AbpSession.TenantId))
                {
                    long userId = AbpSession.UserId ?? -1;
                    if (userId == -1) { throw new Exception(); }
                    
                    var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.UserId == userId && x.Type == "Monthly");
                    if (!subscriptions.Any())
                    {
                        return false;
                    }

                    StripeSdk.StripeConfiguration.ApiKey = _configuration["StripeSettings:SecretKey"];
                    var subscriptionService = new StripeSdk.SubscriptionService();

                    string subscriptionId = string.Empty;

                    if (subscriptions.Count > 0)
                    {
                        subscriptions.ForEach((subscription) => {
                            subscriptionId = subscription.SubscriptionId ?? string.Empty;
                            if (!string.IsNullOrEmpty(subscriptionId))
                            {
                                try
                                {
                                    var subscriptionStripe = subscriptionService.Get(subscriptionId);
                                    if (subscriptionStripe.Status != "canceled")
                                    {
                                        subscriptionService.Cancel(subscriptionId);
                                    }
                                }
                                catch (StripeSdk.StripeException) { }
                            }

                            subscription!.Type = "Unsubscribed";
                            subscription.EndDate = null;
                            subscription = _subscriptionRepository.Update(subscription);
                            CurrentUnitOfWork.SaveChanges();
                        });

                        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
                        {
                            var user = await _userRepository.FirstOrDefaultAsync(userId);
                            if (user != null)
                            {
                                await _appClient.NotifyOnCancelSubscriptionEmail(user);
                            }
                            return true;
                        }
                    }
                    return false;
                }
            }
            catch (Exception)
            {
                return false;
            }
        }

        [UnitOfWork]
        public async Task<bool> HaveActiveMonthlySubscription(long userId)
        {
            using (UnitOfWorkManager.Current.SetTenantId(AbpSession.TenantId))
            {
                var monthlySubscriptions = await _subscriptionRepository.GetAllListAsync(x => x.UserId == userId && x.Type == "Monthly");
                bool haveActiveMonthlySubscription = monthlySubscriptions.Any(x => x.EndDate >= DateTime.Now.Date.AddHours(23).AddMinutes(59).AddSeconds(59));
                return haveActiveMonthlySubscription;
            }
        }

        [UnitOfWork]
        public async Task<List<User>> GetUsersWithOneTimeSubscriptionEnded()
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                var now = DateTime.UtcNow;

                var subscriptions = await _subscriptionRepository.GetAll().Include(x => x.User)
                                    .Where(s => s.Type == "OneTime" && s.EndDate.HasValue && s.EndDate.Value < now)
                                    .ToListAsync();
                var users = subscriptions
                            .GroupBy(s => s.UserId)
                            .Select(group => group
                                .OrderByDescending(s => s.EndDate)
                                .FirstOrDefault())
                            .Where(subscription => subscription != null && subscription.User != null)
                            .Select(subscription => subscription!.User!)
                            .Distinct()
                            .ToList();

                return users;
            }
        }

        [UnitOfWork]
        public async Task<bool> SetExpiredSubscriptionAsync(long userId)
        {
            using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
            {
                try
                {
                    /*var subscriptions = await _subscriptionRepository.GetAll().Include(x => x.UserId == userId)
                                    .Where(s => s.Type == "OneTime" || s.Type == "Monthly").ToListAsync();*/
                    var subscriptions = await _subscriptionRepository.GetAllListAsync(x => x.UserId == userId);
                   
                    foreach (var subscription in subscriptions)
                    {
                        /*if (subscription.Type == "Monthly")
                        {
                            subscription.Type = "MonthlyExpired";                            
                        }

                        if (subscription.Type == "OneTime")
                        {
                            subscription.Type = "OneTimeExpired";
                        }*/

                        if (subscription.Type == "Monthly" || subscription.Type == "OneTime")
                        {
                            await _subscriptionRepository.DeleteAsync(subscription);
                            await CurrentUnitOfWork.SaveChangesAsync();   
                        }                                              
                    }

                    return true;
                }
                catch (Exception)
                {
                    throw;
                }                
            }
                
        }

        [UnitOfWork]
        public async Task<bool> HaveActiveSubscriptionAsync()
        {
            using (UnitOfWorkManager.Current.SetTenantId(AbpSession.TenantId))
            {
                try
                {
                    bool isActive = await _subscriptionRepository
                    .GetAllListAsync(x => x.UserId == AbpSession.UserId)
                    .ContinueWith(task => task.Result
                        .Any(subscription =>
                            (subscription.Type == "Monthly" || subscription.Type == "OneTime") &&
                            subscription.EndDate.HasValue &&
                            subscription.EndDate >= DateTime.Now.Date
                        )
                    );

                    return isActive;
                }
                catch (Exception)
                {
                    throw;
                }
            }

        }

        [UnitOfWork]
        public async Task<bool> HaveActiveOneTimeSubscriptionAsync()
        {
            using (UnitOfWorkManager.Current.SetTenantId(AbpSession.TenantId))
            {
                bool isActive = await _subscriptionRepository
                .GetAllListAsync(x => x.UserId == AbpSession.UserId)
                .ContinueWith(task => task.Result
                    .Any(subscription =>
                        (subscription.Type == "OneTime") &&
                        subscription.EndDate.HasValue &&
                        subscription.EndDate >= DateTime.Now.Date
                    )
                );

                return isActive;
            }
        }
    }
}
