using System.Threading.Tasks;
using SelfRep.Business.Questions.Dto;

namespace SelfRep.Business.Questions.Services;

public interface IGeneralInformationAppService
{
    public Task<GeneralInformationDto> GetByUserIdAsync(long userId);
    public Task<GeneralInformationDto> GetAsync();
    public Task<GeneralInformationDto> GetByIdAsync(long id);
    public Task<GeneralInformationDto> CreateAsync(GeneralInformationDto generalInformationDto);
    public Task<GeneralInformationDto> UpdateAsync(GeneralInformationDto generalInformationDto);
    public Task<bool> DeleteByUserId(long userId);
}
