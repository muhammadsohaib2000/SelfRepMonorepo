using System.Threading.Tasks;
using Abp.Application.Services;
using SelfRep.Sessions.Dto;

namespace SelfRep.Sessions
{
    public interface ISessionAppService : IApplicationService
    {
        Task<GetCurrentLoginInformationsOutput> GetCurrentLoginInformations();
    }
}

