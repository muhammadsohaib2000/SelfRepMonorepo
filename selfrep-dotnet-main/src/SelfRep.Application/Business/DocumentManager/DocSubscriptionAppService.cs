using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Domain.Repositories;
using SelfRep.Business.DocumentManager.Dto;
using SelfRep.Models;
using SelfRep.Models.DocumentManager;

namespace SelfRep.Business.DocumentManager
{
    [AbpAuthorize]
    public class DocSubscriptionAppService : SelfRepAppServiceBase, IDocSubscriptionAppService
    {
        private readonly IRepository<DocSubscription, long> _docSubscriptionRepository;

        public DocSubscriptionAppService(IRepository<DocSubscription, long> docSubscriptionRepository)
        {
            _docSubscriptionRepository = docSubscriptionRepository;
        }

        public async Task<DocSubscriptionDto> AddDocSubscriptionAsync(DocSubscriptionDto input)
        {
            if (!AbpSession.UserId.HasValue) return null;

            try
            {
                var documentSubscription = new DocSubscription();
                this.ObjectMapper.Map(input, documentSubscription);

                documentSubscription = await _docSubscriptionRepository.InsertAsync(documentSubscription);
                await this.CurrentUnitOfWork.SaveChangesAsync();

                var result = new DocSubscriptionDto();
                this.ObjectMapper.Map(documentSubscription, result);
                return result;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public async Task<ICollection<DocSubscriptionDto>> GetDocSubscriptionByUserIdAsync(long userId)
        {
            try
            {
                var result = await _docSubscriptionRepository.GetAllListAsync(u => u.UserId == userId);
                return ObjectMapper.Map<List<DocSubscriptionDto>>(result);
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }

        public DocSubscriptionDto GetDocSubscriptionByDocumentId(long documentId, long subscriptionId)
        {
            try
            {
                var documentSubscription = new DocSubscriptionDto();
                var result = _docSubscriptionRepository.GetAllListAsync(d => d.DocumentId == documentId && d.SubscriptionId == subscriptionId).Result.FirstOrDefault();

                this.ObjectMapper.Map(result, documentSubscription);

                return documentSubscription;
            }
            catch (Exception e)
            {
                Console.WriteLine(e);
                throw;
            }
        }
    }
}
