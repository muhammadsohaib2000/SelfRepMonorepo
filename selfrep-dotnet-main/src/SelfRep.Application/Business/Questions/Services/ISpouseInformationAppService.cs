using System.Threading.Tasks;
using SelfRep.Business.Questions.Dto;

namespace SelfRep.Business.Questions.Services;

public interface ISpouseInformationAppService
{
    public Task<SpouseInformationDto> GetByUserIdAsync(long userId);
    public Task<SpouseInformationDto> GetAsync();
    public Task<SpouseInformationDto> GetByIdAsync(long id);
    public Task<SpouseInformationDto> CreateAsync(SpouseInformationDto spouseInformationDto);
    public Task<SpouseInformationDto> UpdateAsync(SpouseInformationDto spouseInformationDto);
    public Task<bool> DeleteByUserId(long userId);   
}
