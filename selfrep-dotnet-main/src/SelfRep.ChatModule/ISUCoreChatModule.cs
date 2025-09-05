using Abp.AutoMapper;
using Abp.Modules;
using Abp.Reflection.Extensions;

namespace SelfRep.ChatModule
{
    [DependsOn(
        typeof(AbpAutoMapperModule))]
    public class ISUCoreChatModule : AbpModule
    {
        public override void Initialize()
        {
            //IocManager.RegisterAssemblyByConvention(Assembly.GetExecutingAssembly());

            var thisAssembly = typeof(ISUCoreChatModule).GetAssembly();

            IocManager.RegisterAssemblyByConvention(thisAssembly);

            Configuration.Modules.AbpAutoMapper().Configurators.Add(
                // Scan the assembly for classes which inherit from AutoMapper.Profile
                cfg => cfg.AddMaps(thisAssembly)
            );

        }
    }
}
