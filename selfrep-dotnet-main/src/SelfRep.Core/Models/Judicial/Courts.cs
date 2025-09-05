using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Judicial;

[Table("Judicial.Courts")]
public class Courts : Entity<long>
{
    public string Name { get; set; }
    public string State  { get; set; }
    public string? Address  { get; set; }
    public long UserId { get; set; }
    public string? Phone { get; set; }
    public string? Fax { get; set; }   
    public string? Email { get; set; }
    public string? Country { get; set; }

}
