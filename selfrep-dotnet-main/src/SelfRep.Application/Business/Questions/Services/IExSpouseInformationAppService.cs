using System.Collections.Generic;
using System.Threading.Tasks;
using SelfRep.Business.Questions.Dto;

namespace SelfRep.Business.Questions.Services;

public interface IExSpouseInformationAppService
{
    public Task<ICollection<ExSpouseInformationDto>> GetByUserIdAsync(long userId);
    public Task<ExSpouseInformationDto> GetByIdAsync(long id);
    public Task<ICollection<ExSpouseInformationDto>> CreateAsync(ICollection<ExSpouseInformationDto> exList);
    Task<ICollection<ExSpouseInformationDto>> UpdateAsync(ICollection<ExSpouseInformationDto> exList);
    public Task<bool> DeleteByUserId(long userId);
    public Task<ICollection<ExSpouseInformationDto>> GetAll();
}
