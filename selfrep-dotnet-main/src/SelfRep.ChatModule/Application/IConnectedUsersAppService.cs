using Abp.Application.Services;
using SelfRep.ChatModule.Dtos;
using SelfRep.ChatModule.Models;

namespace SelfRep.ChatModule.Application
{
    internal interface IConnectedUsersAppService : IAsyncCrudAppService<ConnectedUsersDto, long, PagedConnectedUsersResultDto, ConnectedUsersDto, ConnectedUsersDto>
    {
        public Task<ConnectedUsers> GetByUserId(long userId);
        public Task<ConnectedUsers> GetByConnectionId(string cxnId);

    }
}
