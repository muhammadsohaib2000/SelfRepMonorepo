using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services;
using SelfRep.Business.Profile.Dto;

namespace SelfRep.Business.Profile
{
    public interface IProfileAppService : IAsyncCrudAppService<ProfileDto, long, PagedProfileResultRequestDto, CreateProfileDto, ProfileDto>
    {

    }
}
