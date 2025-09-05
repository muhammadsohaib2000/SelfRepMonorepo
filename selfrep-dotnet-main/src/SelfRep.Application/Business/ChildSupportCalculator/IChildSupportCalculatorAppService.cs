using System.Threading.Tasks;
using Abp.Application.Services;
using SelfRep.Business.ChildSupportCalculator.Dto;

namespace SelfRep.Business.ChildSupportCalculator
{
    public interface IChildSupportCalculatorAppService
    {
        Task<CalculatorOutputDto> Calculate(CalculatorInputDto input);
    }
}
