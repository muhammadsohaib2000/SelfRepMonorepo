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

namespace SelfRep.ChatModule.Application
{
    public class ChatGroupAppService : AsyncCrudAppService<Groups, GroupDto, long, GroupDto>, IChatGroupAppService
    {
        private readonly IRepository<Groups, long> _groupRepository;

        public ChatGroupAppService(IRepository<Groups, long> groupRepository) : base(groupRepository)
        {
            _groupRepository =groupRepository;
        }

      /*  public Task DeleteMessageAsync(EntityDto<long> input)
        {
            throw new NotImplementedException();
        }*/

        /*public Task<ICollection<MessageDto>> GetMessagesAsync()
        {
            throw new NotImplementedException();
        }*/

       /* public Task<MessageDto> InsertMessageAsync(MessageDto input)
        {
            throw new NotImplementedException();
        }

        public Task<MessageDto> UpdateMessageAsync(MessageDto input)
        {
            throw new NotImplementedException();
        }*/
    }
}
