using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.ChatModule.Models;

namespace SelfRep.ChatModule.Dtos
{
    [AutoMapFrom(typeof(ConnectedUsers))]
    [AutoMapTo(typeof(ConnectedUsers))]
    public class ConnectedUsersDto : EntityDto<long>
    {
        public string? ConnectionId { get; set; }
        public string? Name { get; set; }
        public long? UserId { get; set; }
        public bool online { get; set; }
    }
}
