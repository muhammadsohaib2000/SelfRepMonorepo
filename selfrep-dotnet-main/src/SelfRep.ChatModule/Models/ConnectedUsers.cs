using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;
using Abp.Domain.Entities;

namespace SelfRep.ChatModule.Models
{
    [Table("ConnectedUsers")]
    public class ConnectedUsers : Entity<long>
    {
        public string? ConnectionId { get; set; }
        public string? Name { get; set; }
        public long ? UserId { get; set; }
        public bool online { get; set;}
    }
}
