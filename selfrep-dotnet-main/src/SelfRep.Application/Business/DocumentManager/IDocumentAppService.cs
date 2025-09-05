using Abp.Application.Services;
using SelfRep.Business.DocumentManager.Dto;

namespace SelfRep.Business.DocumentManager
{
    public interface IDocumentAppService : IAsyncCrudAppService<DocumentDto, long, PagedDocumentResultRequestDto, CreateDocumentDto, DocumentDto>
    {

    }   
}
