using System;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models;
using SelfRep.Models.DocumentManager;

namespace SelfRep.Business.DocumentManager.Dto
{
    [AutoMapFrom(typeof(DocSubscription))]
    [AutoMapTo(typeof(DocSubscription))]
    public class DocSubscriptionDto : EntityDto<long>
    {
        public long UserId { get; set; }
        public long DocumentId { get; set; }
        public long SubscriptionId { get; set; }
    }
}
