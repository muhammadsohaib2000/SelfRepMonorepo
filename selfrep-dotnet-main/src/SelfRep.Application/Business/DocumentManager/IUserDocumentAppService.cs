using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;
using SelfRep.Business.DocumentManager.Dto;

namespace SelfRep.Business.DocumentManager;

public interface IUserDocumentAppService
{
    public Task<ICollection<UserDocumentCategoryDto>> GetDocumentCategories();
    public Task<ICollection<UserDocumentDto>> GetAllProofOfIncomeAsync();
    public Task<UserDocumentDto> CreateProofOfIncomeAsync(IFormFile document, string description);
    public Task<UserDocumentDto> UpdateProofOfIncomeAsync(IFormFile? document, string description, long id);
    public Task<UserDocumentDto> UpdateProofOfIncomeWithoutFileAsync(string description, long id);
    public Task<ICollection<UserDocumentDto>> GetAllProofOfIncomeByUserId(long userId);
    public Task<bool> DeleteProofOfIncomeByUserId(long userId);
    
    public Task<ICollection<UserDocumentDto>> GetAllRequiredDocumentsAsync();
    public Task<UserDocumentDto> CreateRequiredDocumentsAsync(IFormFile document, string description);
    public Task<UserDocumentDto> UpdateRequiredDocumentsAsync(IFormFile? document, string description, long id);
    public Task<UserDocumentDto> UpdateRequiredDocumentsWithoutFileAsync(string description, long id);
    public Task<ICollection<UserDocumentDto>> GetAllRequiredDocumentsByUserId(long userId);   

}
