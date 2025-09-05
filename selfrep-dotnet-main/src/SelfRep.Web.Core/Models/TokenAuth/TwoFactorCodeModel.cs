using System.ComponentModel.DataAnnotations;
namespace SelfRep.Models.TokenAuth
{
    public class TwoFactorCodeModel
    {
        [Required]
        public string Code { get; set; }
    }
}

