using System;
using System.Threading.Tasks;
using Abp.AspNetCore.Mvc.Controllers;
using Abp.IdentityFramework;
using Microsoft.AspNetCore.Identity;
using SelfRep.Configuration;
using SelfRep.Helpers;
using SelfRep.Models.Message;
namespace SelfRep.Controllers
{
    public abstract class SelfRepControllerBase : AbpController
    {
        protected SelfRepControllerBase()
        {
            LocalizationSourceName = SelfRepConsts.LocalizationSourceName;
        }
        protected void CheckErrors(IdentityResult identityResult)
        {
            identityResult.CheckErrors(LocalizationManager);
        }
        protected async Task<EmailModel> GetAppMailMessage(string viewName, EmailModel emailModel)
        {
            try
            {
                // if not set data use settings data
                if (string.IsNullOrEmpty(emailModel.AppLogo))
                {
                    // append settings data
                    var appLogoSmall = await this.SettingManager.GetSettingValueAsync(AppSettingNames.AppLogoSmall);
                    emailModel.AppLogo = appLogoSmall;
                }
                if (string.IsNullOrEmpty(emailModel.AppName))
                {
                    // append settings data
                    var appName = await this.SettingManager.GetSettingValueAsync(AppSettingNames.AppName);
                    emailModel.AppName = appName;
                }
                //
                // render email view
                //
                emailModel.Html = this.RenderView(viewName, emailModel, false);
                return emailModel;
            }
            catch (Exception ex)
            {
                Abp.Logging.LogHelper.LogException(ex);
                return null;
            }
        }
    }
}

