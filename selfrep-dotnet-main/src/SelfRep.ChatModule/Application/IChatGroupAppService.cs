using Abp.Application.Services.Dto;
using Abp.Application.Services;
using SelfRep.ChatModule.Dtos;

namespace SelfRep.ChatModule.Application
{
    public interface IChatGroupAppService : IApplicationService
    {
       /* Task<MessageDto> InsertMessageAsync(MessageDto input);
        Task<MessageDto> UpdateMessageAsync(MessageDto input);
        Task DeleteMessageAsync(EntityDto<long> input);*/
       // Task<ICollection<MessageDto>> GetMessagesAsync();
    }
}
