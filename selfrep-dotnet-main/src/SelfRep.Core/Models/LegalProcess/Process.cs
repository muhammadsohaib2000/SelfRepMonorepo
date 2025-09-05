using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.LegalProcess
{
    [Table("LegalProcess")]
    public class Process : Entity<long>
    {
        public string Name { get; set; }
    }
}
