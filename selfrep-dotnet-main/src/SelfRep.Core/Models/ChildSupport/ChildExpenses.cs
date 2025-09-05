using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.ChildSupport
{
    [Table("ChildExpenses")]
    public class ChildExpenses : Entity<long>
    {        
        public string ColumnName { get; set; }
        public string Expense { get; set; }
    }
}
