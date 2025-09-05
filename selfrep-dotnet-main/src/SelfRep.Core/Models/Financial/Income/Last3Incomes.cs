using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Financial.Income
{
    [Table("Financial.Income.Last3Incomes")]
    public class Last3Incomes : Entity<long>
    {
        public string Years { get; set; }
        public double Amount { get; set; }
        public IncomeInformation IncomeInformation { get; set; }
    }
}
