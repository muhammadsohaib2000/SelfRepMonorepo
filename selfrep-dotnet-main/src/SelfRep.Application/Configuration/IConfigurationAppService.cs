using System.Threading.Tasks;
using SelfRep.Configuration.Dto;

namespace SelfRep.Configuration
{
    public interface IConfigurationAppService
    {
        Task ChangeUiTheme(ChangeUiThemeInput input);

        // Uncomment to able users set two factor authentication
        //Task<IdentityResult> SetTwoFactorEnabledAsync(TwoFactorStatusInput input);
        Task SetTwoFactorEnabledGlobally(TwoFactorStatusInput input);
        Task SetSocialMediaAuthEnabledAsync(ChangeSocialMediaAuthInput input);
        Task ChangeShowTentant(ChangeShowTentantInput input);
        Task ChangeLogoImage(ChangeLogoImageInput input);
        bool GetShowTentant();
        Task ChangeMaterialTheme(ChangeMaterialThemeInput input);
        bool GetCouponSubscription();
        Task SetCouponSubscription(bool input);
        int GetCouponNumber();
        Task SetCouponNumber(int input);

        Task SetIsFormsCompleted(bool input);
        bool GetIsFormsCompleted();
    }
}

