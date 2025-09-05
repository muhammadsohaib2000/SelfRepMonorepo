using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models
{
    [Table("Exspouse")]
    public class ExSpouse : Entity<long>
    {
        public string? MaidenName { get; set; }

        public DateTime? DateOfMarriage { get; set; }
       
        public string? CityOfMarriage { get; set; }      
        
        public DateTime? SeparationDate { get; set; }

        public DateTime? StartLivingTogether { get; set; }
        
        public virtual long UserId { get; set; }
    }
}
