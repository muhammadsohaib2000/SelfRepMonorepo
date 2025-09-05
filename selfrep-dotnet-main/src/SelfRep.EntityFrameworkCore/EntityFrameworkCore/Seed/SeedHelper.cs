using System;
using System.Transactions;
using Abp.Dependency;
using Abp.Domain.Uow;
using Abp.EntityFrameworkCore.Uow;
using Abp.MultiTenancy;
using Microsoft.EntityFrameworkCore;
using SelfRep.EntityFrameworkCore.Seed.ChildExpensesSeed;
using SelfRep.EntityFrameworkCore.Seed.Host;
using SelfRep.EntityFrameworkCore.Seed.LegalProcess;
using SelfRep.EntityFrameworkCore.Seed.Tenants;

namespace SelfRep.EntityFrameworkCore.Seed
{
    public static class SeedHelper
    {
        public static void SeedHostDb(IIocResolver iocResolver)
        {
            WithDbContext<SelfRepDbContext>(iocResolver, SeedHostDb);
        }

        public static void SeedHostDb(SelfRepDbContext context)
        {
            context.SuppressAutoSetTenantId = true;

            // Host seed
            new InitialHostDbBuilder(context).Create();

            // Default tenant seed (in host database).
            new DefaultTenantBuilder(context).Create();
            new TenantRoleAndUserBuilder(context, 1).Create();
            
            // Default values
            new DefaultTenantValuesBuilder(context, 1).Create();

            // Legal process
            new DefaultLegalProcessCreator(context).Create();

            // Child Expenses
            new DefaultChildExpensesCreator(context).Create();

            // Document Tags
            new DocumentTagsBuilder(context, 1).Create();
        }

        private static void WithDbContext<TDbContext>(IIocResolver iocResolver, Action<TDbContext> contextAction)
            where TDbContext : DbContext
        {
            using (var uowManager = iocResolver.ResolveAsDisposable<IUnitOfWorkManager>())
            {
                using (var uow = uowManager.Object.Begin(TransactionScopeOption.Suppress))
                {
                    var context = uowManager.Object.Current.GetDbContext<TDbContext>(MultiTenancySides.Host);

                    contextAction(context);

                    uow.Complete();
                }
            }
        }
    }
}

