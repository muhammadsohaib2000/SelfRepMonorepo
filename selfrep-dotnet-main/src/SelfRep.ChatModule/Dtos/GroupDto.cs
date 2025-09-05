using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.ChatModule.Models;

namespace SelfRep.ChatModule.Dtos
{
    [AutoMapFrom(typeof(Groups))]
    [AutoMapTo(typeof(Groups))]
    public class GroupDto : EntityDto<long>
    {
        public string? GroupName { get; set; }
    }
}
