using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace SelfRep.Models.Questions;

[Table("Question_AddressInformation")]
public class AddressInformation: Entity<long>
{
    public string CurrentAddress { get; set; }
    public string CurrentZipCode { get; set; }
    public int TimeLivingInCurrentAddress { get; set; }
    public string PreviousAddress { get; set; }
    public string PreviousZipCode { get; set; }
    public string PhoneNumber { get; set; }
    public string CellPhoneNumber { get; set; }
    public string EmailAddress { get; set; }
    public long UserId { get; set; }
}
