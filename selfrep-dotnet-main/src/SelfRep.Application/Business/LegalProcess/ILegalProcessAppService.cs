using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services;
using SelfRep.Business.LegalProcess.Dto;

namespace SelfRep.Business.LegalProcess
{
    public interface ILegalProcessAppService : IAsyncCrudAppService<LegalProcessDto, long>
    {

    }
}
