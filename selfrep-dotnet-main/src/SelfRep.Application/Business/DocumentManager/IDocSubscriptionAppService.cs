using System.Collections;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using SelfRep.Business.DocumentManager.Dto;

namespace SelfRep.Business.DocumentManager
{   
    public interface IDocSubscriptionAppService
    {        
        public Task<DocSubscriptionDto> AddDocSubscriptionAsync(DocSubscriptionDto docSubscription);
        public Task<ICollection<DocSubscriptionDto>> GetDocSubscriptionByUserIdAsync(long userId);
        public DocSubscriptionDto GetDocSubscriptionByDocumentId(long documentId, long subscriptionId);
    }
}



