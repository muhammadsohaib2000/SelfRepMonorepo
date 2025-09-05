using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Income;

namespace SelfRep.Business.Financial.Income.Dto;

[AutoMap(typeof(IncomeSource))]
public class IncomeSourceDto : EntityDto<long>
{
    public string Source { get; set; }
    public double Amount { get; set; }
}
