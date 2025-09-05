using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.ChatModule.Models;

namespace SelfRep.ChatModule.Dtos
{
    [AutoMapFrom(typeof(Messages))]
    [AutoMapTo(typeof(Messages))]
    public class MessageDto : EntityDto<long>
    {
        public string? message { get; set; }
        public string? userName { get; set; }
        public string? groupName { get; set; }
        public DateTime Sent { get; set; }
        public string? toUser { get; set; }
        public long toUserId { get; set; }
        public long userId { get; set; }
        public bool newMessage { get; set; } = true;
    }
}
