using System.ComponentModel.DataAnnotations;

namespace SelfRep.Models.TokenAuth
{
    public class EmailVerificationModel
    {
        [Required]
        public long UserId { get; set; }
    }
}

