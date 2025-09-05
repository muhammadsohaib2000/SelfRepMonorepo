using Abp.Application.Services.Dto;
using Abp.Application.Services;
using SelfRep.ChatModule.Dtos;
using Microsoft.AspNetCore.SignalR;
using SelfRep.ChatModule.Models;

namespace SelfRep.ChatModule.Application
{
    public interface IChatMessageAppService : IApplicationService
    {
        Task<int> GetMessageQtyByUserId(long UserId);
        Task<List<MessageDto>> GetNewMessagesByUserIdAsync(long UserId);
        Task<List<MessageDto>> GetMessagesByUserIdAsync(long LoggedUserId, long UserId);
    }
}
