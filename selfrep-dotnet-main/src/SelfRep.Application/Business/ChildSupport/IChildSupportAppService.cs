using System.Threading.Tasks;
using SelfRep.Business.ChildSupport.Dto;

namespace SelfRep.Business.ChildSupport
{
    public interface IChildSupportAppService
    {
        public Task<ChildResponsibleDto> GetChildResponsibleAsync();
        public Task<ChildResponsibleDto> CreateChildResponsibleAsync(ChildResponsibleAddModelDto input);
        public Task<ChildResponsibleDto> UpdateChildResponsibleAsync(ChildResponsibleDto input);
        public Task<ChildResponsibleDto> GetChildResponsibleByUserIdAsync(long userId);
        public Task<string> GetChildExpenseByColumnName(string columnName);
        public Task<bool> DeleteChildExpenseByUserId(long userId);
    }
}
