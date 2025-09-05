using System.Reflection.Metadata;
using Abp.Application.Services;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.DependencyInjection;
using SelfRep.ChatModule.Dtos;
using SelfRep.ChatModule.Models;
using SelfRep.Redis;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;

namespace SelfRep.ChatModule.Application
{
    public class ChatMessageAppService : AsyncCrudAppService<Messages, MessageDto, long, MessageDto>, IChatMessageAppService
    {
        private readonly IRepository<Messages, long> _messageRepository;
        private readonly IRedisCacheService _redisCacheService;

        public ChatMessageAppService(IRepository<Messages, long> messageRepository, IRedisCacheService redisCacheService) : base(messageRepository)
        {
            _messageRepository = messageRepository;
            _redisCacheService = redisCacheService;
        }

        public async Task<int> GetMessageQtyByUserId(long UserId)
        {
            List<string> otherParams = new List<string>();
            otherParams.Add("qty");
            otherParams.Add(UserId.ToString());

            var cacheData = await _redisCacheService.GetCacheAsync<int>(new KeyParameters() { TableName = "Messages", OtherParams = otherParams });
            //If so, then return the data from cache
            if (cacheData != null)
            {
                return cacheData;
            }

            var qty = 0;
            qty = _messageRepository.GetAllList(x => x.userId == UserId && x.newMessage == true).Count();

            if (qty > 0)
            {
                //Set the Expiration Time according to case
                TimeSpan timeSpan = TimeSpan.FromMinutes(2);

                await _redisCacheService.SetCacheAsync<int>(new KeyParameters() { TableName = "Messages", OtherParams = otherParams }, qty, timeSpan);
            }

            return qty;
        }

       
        public async Task<List<MessageDto>> GetMessagesByUserIdAsync(long LoggedUserId, long UserId)
        {
            List<string> otherParams = new List<string>();
            otherParams.Add("messages");
            otherParams.Add(UserId.ToString());

            var cacheData = await _redisCacheService.GetCacheAsync<List<MessageDto>>(new KeyParameters() { TableName = "Messages", OtherParams = otherParams });
            //If so, then return the data from cache
            if (cacheData != null)
            {
                return cacheData;
            }

            var messagesList = new List<MessageDto>();             
            try
            {
                var result = _messageRepository                     
                    .GetAll()
                    .Where(x => /*x.toUserId == UserId || */(x.userId == LoggedUserId && x.toUserId == UserId) || (x.userId == UserId && x.toUserId == LoggedUserId))
                    .ToList()
                    .OrderBy(x => x.Sent)
                    .Distinct();
                this.ObjectMapper.Map(result, messagesList);

                if (result.Count() > 0)
                {
                    //Set the Expiration Time according to case
                    TimeSpan timeSpan = TimeSpan.FromMinutes(2);

                    await _redisCacheService.SetCacheAsync<List<MessageDto>>(new KeyParameters() { TableName = "Messages", OtherParams = otherParams }, messagesList, timeSpan);
                }

                return messagesList;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public async Task<List<MessageDto>> GetNewMessagesByUserIdAsync(long UserName)
        {
            var messagesList = new List<MessageDto>();
            try
            {
                var result =  _messageRepository.GetAll().Where(x => x.toUserId == UserName && x.newMessage == true).ToList().OrderBy(x => x.Sent);
                this.ObjectMapper.Map(result, messagesList);
                return messagesList;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
           
        }
       
    }
}
