using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;

namespace SelfRep.Business.ChildSupport.Dto
{
    public class ChildExpensesDto : EntityDto<long>
    {
        public string ColumnName { get; set; }
        public string Expense { get; set; }
    }
}
