using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace SelfRep.Models.DocumentManager
{
    [Table("Document.Subscription")]
    public class DocSubscription : Entity<long>
    {
        public long UserId { get; set; }
        public long DocumentId { get; set; }
        public long SubscriptionId { get; set; }
    }
}
