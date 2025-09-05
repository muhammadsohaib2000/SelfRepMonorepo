using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using SelfRep.Business.Questions.Dto;

namespace SelfRep.Business.Questions.Services;

public interface IChildrenInformationAppService
{
    public Task<ICollection<ChildrenInformationDto>> GetByUserIdAsync(long userId);
    public Task<ChildrenInformationDto> GetByIdAsync(long id);
    public Task<ICollection<ChildrenInformationDto>> CreateAsync(ICollection<ChildrenInformationDto> childrenList);
    public Task<ICollection<ChildrenInformationDto>> UpdateAsync(ICollection<ChildrenInformationDto> childrenList);
    public Task<bool> DeleteByUserId(long userId);
    public Task<ICollection<ChildrenInformationDto>> GetAll();

}
