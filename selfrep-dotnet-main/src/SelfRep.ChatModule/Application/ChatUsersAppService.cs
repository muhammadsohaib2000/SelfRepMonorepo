using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using Abp.Domain.Repositories;
using SelfRep.ChatModule.Dtos;
using SelfRep.ChatModule.Models;
using SelfRep.Models;
using SelfRep.Redis;

namespace SelfRep.ChatModule.Application
{
    public class ChatUsersAppService : ApplicationService, IChatUsersAppService
    {
        private readonly IRepository<ConnectedUsers, long> _connectedUsersRepository;
        private readonly IRedisCacheService _redisCacheService;

        public ChatUsersAppService(IRepository<ConnectedUsers, long> connectedUsersRepository, IRedisCacheService redisCacheService) 
        {
            _connectedUsersRepository = connectedUsersRepository;
            _redisCacheService = redisCacheService;
        }

        public async Task<ConnectedUsersDto> CreateAsync(ConnectedUsersDto input)
        {
            try
            {
                var newUser = new ConnectedUsers();
                this.ObjectMapper.Map(input, newUser);

                newUser = await _connectedUsersRepository.InsertAsync(newUser);
                await this.CurrentUnitOfWork.SaveChangesAsync();

                var result = new ConnectedUsersDto();
                this.ObjectMapper.Map(newUser, result);
                return result;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public async Task DeleteAsync(EntityDto<long> input)
        {
            try
            {
                var currUser = await _connectedUsersRepository.GetAsync(input.Id);
                await _connectedUsersRepository.DeleteAsync(currUser);
                await this.CurrentUnitOfWork.SaveChangesAsync();
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public async Task<List<ConnectedUsers>> GetAllAsync()
        {
            List<string> otherParams = new List<string>();
            otherParams.Add("ALL");
            
            var cacheData = await _redisCacheService.GetCacheAsync<List<ConnectedUsers>>(new KeyParameters() { TableName = "ConnectedUsers", OtherParams = otherParams });
            //If so, then return the data from cache
            if (cacheData != null)
            {
                return cacheData;               
            }

            //var keyword = input?.Keyword?.ToLower();
            var query = _connectedUsersRepository.GetAll().ToList();

            if (query != null)
            {
                //Set the Expiration Time according to case
                TimeSpan timeSpan = TimeSpan.FromMinutes(2);

                await _redisCacheService.SetCacheAsync<List<ConnectedUsers>>(new KeyParameters() { TableName = "ConnectedUsers", OtherParams = otherParams }, query, timeSpan);
            }

            return query;
        }

        public async Task<ConnectedUsers> GetByConnectionId(string cxnId)
        {            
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

        public async Task<ConnectedUsersDto> UpdateAsync(ConnectedUsersDto input)
        {
            try
            {
                var currUser = await _connectedUsersRepository.GetAsync(input.Id);
                this.ObjectMapper.Map(input, currUser);

                await _connectedUsersRepository.UpdateAsync(currUser);
                await this.CurrentUnitOfWork.SaveChangesAsync();

                var result = new ConnectedUsersDto();
                this.ObjectMapper.Map(currUser, result);
                return result;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }
    }
}
