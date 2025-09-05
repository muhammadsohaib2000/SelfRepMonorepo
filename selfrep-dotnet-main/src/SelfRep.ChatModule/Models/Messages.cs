using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using Abp.Domain.Entities;

namespace SelfRep.ChatModule.Models
{
    [Table("Messages")]
    public class Messages : Entity<long>
    {        
        [Required]
        public string? message { get; set; }
        public string? userName { get; set; }
        public int? groupName { get; set; }
        [Required]
        public DateTime Sent { get; set; }
        public string? toUser { get; set; }
        public long toUserId { get; set; }
        [Required]
        public long userId { get; set; }
        public int? TenantId { get; set; }
        public bool newMessage { get; set; } = true;
    }
}
