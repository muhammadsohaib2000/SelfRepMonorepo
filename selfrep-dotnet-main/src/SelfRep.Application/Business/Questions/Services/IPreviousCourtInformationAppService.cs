using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SelfRep.Business.Questions.Dto;

namespace SelfRep.Business.Questions.Services;

public interface IPreviousCourtInformationAppService
{
    public Task<PreviousCourtInformationDto> GetByUserIdAsync(long userId);
    public Task<PreviousCourtInformationDto> GetByIdAsync(long id);
    public Task<PreviousCourtInformationDto> CreateAsync(PreviousCourtInformationDto previousCourtInformationDto);
    public Task<PreviousCourtInformationDto> UpdateAsync(PreviousCourtInformationDto previousCourtInformationDto);
    public Task<PreviousCourtInformationDto> DeleteById(long id);
    public Task<bool> DeleteByUserId(long userId);
}
