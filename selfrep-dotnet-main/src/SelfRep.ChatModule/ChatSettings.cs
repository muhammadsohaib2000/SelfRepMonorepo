using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Castle.Core.Configuration;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SelfRep.ChatModule.Application;

namespace SelfRep.ChatModule
{
    public static class ChatSettings
    {
        public static IServiceCollection AddChatSettings(this IServiceCollection services, IConfigurationRoot _appConfiguration)
        {
            return services
                .AddScoped<IChatMessageAppService, ChatMessageAppService>();
        }
    }
}
