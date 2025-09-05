namespace SelfRep.Authorization
{
    public static class PermissionNames
    {
        public const string Api_ClientUser = "Api.ClientUser";
        public const string Func_ChangeApplicationSettings = "Func.ChangeApplicationSettings";
        public const string Func_ChangeShowTentant = "Func.ChangeShowTentant";
        public const string Func_ChangeLogoImage = "Func.ChangeLogoImage";
        public const string Func_Jobs = "Func.Jobs";
        public const string Pages_Tenants = "Pages.Tenants";
        public const string Pages_Users = "Pages.Users";
        public const string Pages_Users_Activation = "Pages.Users.Activation";
        public const string Pages_Roles = "Pages.Roles";
        public const string Pages_Tasks = "Pages.Tasks";
        public const string Pages_Settings = "Pages.Settings";
        public const string Pages_GlobalSettings = "Pages.GlobalSettings";
        // App
        public const string Pages_Profile = "Pages.Profile";
        
        //Courts
        public const string Pages_ManagementJudicialCourts = "Pages.ManagementJudicialCourts";

        //Lawyers
        public const string Pages_ManagementLawyers = "Pages.ManagementLawyers";


        public static bool IsPermissionChangeApplicationSettings(string permissionName)
        {
            return permissionName == Func_ChangeApplicationSettings;
        }
        public static bool IsPermissionChangeShowTentant(string permissionName)
        {
            return permissionName == Func_ChangeShowTentant;
        }
        public static bool IsPermissionChangeLogoImage(string permissionName)
        {
            return permissionName == Func_ChangeLogoImage;
        }
        public static bool IsPermissionJobs(string permissionName)
        {
            return permissionName == Func_Jobs;
        }
        public static bool IsPermissionApiClientUser(string permissionName)
        {
            return permissionName == Api_ClientUser;
        }
    }
}

