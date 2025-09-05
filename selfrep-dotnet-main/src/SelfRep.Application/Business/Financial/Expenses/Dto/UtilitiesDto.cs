using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Expenses;

namespace SelfRep.Business.Financial.Expenses.Dto;

[AutoMap(typeof(Utilities))]
public class UtilitiesDto : EntityDto<long>
{
    public string Expense { get; set; }
    public double Value { get; set; }

    public long UserId { get; set; }
}
