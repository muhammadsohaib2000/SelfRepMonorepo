using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using SelfRep.Models.Financial.Income;

namespace SelfRep.Business.Financial.Income.Dto
{
    [AutoMap(typeof(Last3Incomes))]
    public class Last3IncomesDto : EntityDto<long>
    {
        public string Years { get; set; }
        public double Amount { get; set; }    
        //public long IncomeInformationId { get; set; }
    }
}
