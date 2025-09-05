using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models;

[Table("Documents.UserDocuments")]
public class UserDocument : Entity<long>
{
    public long UserId { get; set; }
    public byte[] Document { get; set; }
    public string Description { get; set; }
    public string Filename { get; set; }
    public DocumentSection Section { get; set; }
}

public enum DocumentSection
{
    ProofOfIncome, RequiredDocuments
}
