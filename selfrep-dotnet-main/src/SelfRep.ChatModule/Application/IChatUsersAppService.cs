using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using SelfRep.ChatModule.Dtos;
using SelfRep.ChatModule.Models;

namespace SelfRep.ChatModule.Application
{
    public interface IChatUsersAppService
    {
        public Task<ConnectedUsers> GetByUserId(long userId);
        public Task<ConnectedUsers> GetByConnectionId(string cxnId);
        public Task<ConnectedUsersDto> CreateAsync(ConnectedUsersDto input);
        public Task<ConnectedUsersDto> UpdateAsync(ConnectedUsersDto input);
        public Task DeleteAsync(EntityDto<long> input);
        public Task<List<ConnectedUsers>> GetAllAsync();
    }
}
