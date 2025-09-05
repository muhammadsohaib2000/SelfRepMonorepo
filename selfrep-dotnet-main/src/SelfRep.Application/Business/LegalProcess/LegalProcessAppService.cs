using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Domain.Repositories;
using SelfRep.Business.LegalProcess.Dto;
using SelfRep.Models.LegalProcess;

namespace SelfRep.Business.LegalProcess
{
    public class LegalProcessAppService : AsyncCrudAppService<Process, LegalProcessDto, long>, ILegalProcessAppService
    {
        private readonly IRepository<Process, long> _processRepository;
        public LegalProcessAppService(IRepository<Process, long> repository) : base(repository)
        {
            _processRepository = repository;
        }
    }
}
