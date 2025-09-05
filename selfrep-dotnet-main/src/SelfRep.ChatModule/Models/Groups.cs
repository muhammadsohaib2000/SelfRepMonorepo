using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace SelfRep.ChatModule.Models
{
    [Table("Groups")]
    public class Groups : Entity<long>
    {        
        [Required]
        public string? GroupName { get; set; }
    }
}
