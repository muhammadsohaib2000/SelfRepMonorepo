using System.Data.Common;
using Microsoft.EntityFrameworkCore;

namespace SelfRep.EntityFrameworkCore
{
    public static class SelfRepDbContextConfigurer
    {
        public static void Configure(DbContextOptionsBuilder<SelfRepDbContext> builder, string connectionString)
        {
            builder.UseNpgsql(connectionString);
        }

        public static void Configure(DbContextOptionsBuilder<SelfRepDbContext> builder, DbConnection connection)
        {
            builder.UseNpgsql(connection);
        }
    }
}

