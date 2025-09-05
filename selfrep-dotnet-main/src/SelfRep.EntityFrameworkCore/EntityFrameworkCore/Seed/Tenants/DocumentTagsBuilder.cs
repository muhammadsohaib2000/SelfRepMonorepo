using System.Linq;
using Microsoft.EntityFrameworkCore;
using SelfRep.Models;

namespace SelfRep.EntityFrameworkCore.Seed.Tenants
{
    public class DocumentTagsBuilder
    {
        private readonly SelfRepDbContext _context;
        private readonly int _tenantId;

        public DocumentTagsBuilder(SelfRepDbContext context, int tenantId)
        {
            _context = context;
            _tenantId = tenantId;
        }

        public void Create()
        {
            CreateTags();
        }

        private void CreateTags()
        {
            var isFilled = _context.DocumentTags.IgnoreQueryFilters().FirstOrDefault();
            if (isFilled == null)
            {
                _context.DocumentTags.Add(new DocumentTags() { 
                    Value = "cohabitation",
                    Description = "Cohabitation prenuptial agreement",
                });
                _context.DocumentTags.Add(new DocumentTags()
                {
                    Value = "divorces",
                    Description = "Divorces",
                });
                _context.DocumentTags.Add(new DocumentTags()
                {
                    Value = "separation",
                    Description = "Separation agreement",
                });
                _context.DocumentTags.Add(new DocumentTags()
                {
                    Value = "child",
                    Description = "Child support",
                });
                _context.DocumentTags.Add(new DocumentTags()
                {
                    Value = "custody",
                    Description = "Custody access issues",
                });
                _context.DocumentTags.Add(new DocumentTags()
                {
                    Value = "spousal",
                    Description = "Spousal support/Alimony",
                });
                _context.DocumentTags.Add(new DocumentTags()
                {
                    Value = "married",
                    Description = "Married",
                });
                _context.DocumentTags.Add(new DocumentTags()
                {
                    Value = "unmarried",
                    Description = "Unmarried",
                });

                _context.DocumentTags.Add(new DocumentTags()
                {
                    Value = "property",
                    Description = "Property Issues",
                });

                _context.SaveChanges();
            }
        }
    }
}
