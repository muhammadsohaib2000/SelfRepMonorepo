using Abp.Application.Services;
using Abp.Collections.Extensions;
using Abp.Domain.Repositories;
using Abp.Extensions;
using SelfRep.Authorization.Users;
using SelfRep.ChatModule.Dtos;
using SelfRep.ChatModule.Models;
using SelfRep.Models;
using SelfRep.Redis;

namespace SelfRep.ChatModule.Application
{
    public class ConnectedUsersAppService : AsyncCrudAppService<ConnectedUsers, ConnectedUsersDto, long, PagedConnectedUsersResultDto, ConnectedUsersDto, ConnectedUsersDto>, IConnectedUsersAppService
    {
        private readonly IRepository<ConnectedUsers, long> _connectedUsersRepository;
        private readonly IRedisCacheService _redisCacheService;

        public ConnectedUsersAppService(IRepository<ConnectedUsers, long> connectedUsersRepository, IRedisCacheService redisCacheService) : base(connectedUsersRepository)
        {
            _connectedUsersRepository = connectedUsersRepository;
            _redisCacheService = redisCacheService;
        }               

        public async Task<ConnectedUsers> GetByConnectionId(string cxnId)
        {
            //Collect the parameters to create the Cache Key
            //The CacheKey is creating using the EntityName_Param1_Param2_ParamN
            //Example: TodoTask_UserId_Keyword_Page2
            List<string> otherParams = new List<string>();
            otherParams.Add(cxnId);

            //Check if the cache exist
            var cacheData = await _redisCacheService.GetCacheAsync<ConnectedUsers>(new KeyParameters() { TableName = "ConnectedUsers", OtherParams = otherParams });
            //If so, then return the data from cache
            if (cacheData != null)
            {
                return cacheData;
            }

            var user = _connectedUsersRepository.FirstOrDefaultAsync(x => x.ConnectionId == cxnId);
            if (user != null)
            {
                //Set the Expiration Time according to case
                TimeSpan timeSpan = TimeSpan.FromMinutes(1);

                await _redisCacheService.SetCacheAsync<ConnectedUsers>(new KeyParameters() { TableName = "ConnectedUsers", OtherParams = otherParams }, user.Result, timeSpan);

            }
            return user.Result;
        }

        public async Task<ConnectedUsers> GetByUserId(long userId)
        {
            //Collect the parameters to create the Cache Key
            //The CacheKey is creating using the EntityName_Param1_Param2_ParamN
            //Example: TodoTask_UserId_Keyword_Page2
            List<string> otherParams = new List<string>();
            otherParams.Add(userId.ToString());

            //Check if the cache exist
            var cacheData = await _redisCacheService.GetCacheAsync<ConnectedUsers>(new KeyParameters() { TableName = "ConnectedUsers", OtherParams = otherParams });
            //If so, then return the data from cache
            if (cacheData != null)
            {
                return cacheData;
            }

            var user = _connectedUsersRepository.FirstOrDefaultAsync(x => x.UserId == userId);

            if (user != null)
            {
                //Set the Expiration Time according to case
                TimeSpan timeSpan = TimeSpan.FromHours(1);

                await _redisCacheService.SetCacheAsync<ConnectedUsers>(new KeyParameters() { TableName = "ConnectedUsers", OtherParams = otherParams }, user.Result, timeSpan);

            }

            return user.Result;
        }
        

      /* protected override IQueryable<ConnectedUsers> CreateFilteredQuery(PagedConnectedUsersResultDto input)
        {
            //Collect the parameters to create the Cache Key
            //The CacheKey is creating using the EntityName_Param1_Param2_ParamN
            //Example: TodoTask_UserId_Keyword_Page2
            List<string> otherParams = new List<string>();
            otherParams.Add("ALL");

            //Check if the cache exist
            //var cacheData = GetCache();
            //IQueryable<ConnectedUsers> cacheData;
            var cacheData = _redisCacheService.GetCacheAsync<IQueryable<ConnectedUsers>>(new KeyParameters() { TableName = "ConnectedUsers", OtherParams = otherParams });
            //If so, then return the data from cache
            if (cacheData != null)
            {
                //return cacheData;               
            }

            //var keyword = input?.Keyword?.ToLower();
            var query = _connectedUsersRepository.GetAll().AsQueryable();

            if (query != null)
            {
                //Set the Expiration Time according to case
                TimeSpan timeSpan = TimeSpan.FromMinutes(5);

                _redisCacheService.SetCacheAsync<IQueryable<ConnectedUsers>>(new KeyParameters() { TableName = "ConnectedUsers", OtherParams = otherParams }, query, timeSpan);

            }

            return query;
        }*/
    }
}
