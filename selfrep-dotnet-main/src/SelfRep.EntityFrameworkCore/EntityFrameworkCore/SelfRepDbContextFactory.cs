using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;
using Microsoft.Extensions.Configuration;
using SelfRep.Configuration;
using SelfRep.Web;

namespace SelfRep.EntityFrameworkCore
{
    /* This class is needed to run "dotnet ef ..." commands from command line on development. Not used anywhere else */
    public class SelfRepDbContextFactory : IDesignTimeDbContextFactory<SelfRepDbContext>
    {
        public SelfRepDbContext CreateDbContext(string[] args)
        {
            var builder = new DbContextOptionsBuilder<SelfRepDbContext>();
            var configuration = AppConfigurations.Get(WebContentDirectoryFinder.CalculateContentRootFolder());

            SelfRepDbContextConfigurer.Configure(builder, configuration.GetConnectionString(SelfRepConsts.ConnectionStringName));

            return new SelfRepDbContext(builder.Options);
        }
    }
}

