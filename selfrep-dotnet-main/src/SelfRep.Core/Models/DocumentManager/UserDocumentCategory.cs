using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models;

[Table("Documents.UserDocuments.Categories")]
public class UserDocumentCategory : Entity<long>
{
    public string Name { get; set; }
}
