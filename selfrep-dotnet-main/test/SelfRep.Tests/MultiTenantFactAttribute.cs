using Xunit;

namespace SelfRep.Tests
{
    public sealed class MultiTenantFactAttribute : FactAttribute
    {
        public MultiTenantFactAttribute()
        {
            if (!SelfRepConsts.MultiTenancyEnabled)
            {
#pragma warning disable CS0162 // Unreachable code detected
                Skip = "MultiTenancy is disabled.";
#pragma warning restore CS0162 // Unreachable code detected
            }
        }
    }
}

