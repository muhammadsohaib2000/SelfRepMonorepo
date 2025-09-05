using System.Data;
using System.Linq;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using SelfRep.Models;

namespace SelfRep.EntityFrameworkCore.Seed.Tenants;

public class DefaultTenantValuesBuilder
{
    private readonly SelfRepDbContext _context;
    private readonly int _tenantId;

    private string[] _values = new string[7]
    {
        "Pay cheque stub", "Social assistance stub", "Pension stub", "Worker's compensation stub",
        "Employment insurance stub and last Record of Employment",
        "StatementType of income and expenses/professional activities (for self-employed individuals)",
        "Other (e.g. a letter from your employer confirming all income received to date this year"
    };

    public DefaultTenantValuesBuilder(SelfRepDbContext context, int tenantId)
    {
        _context = context;
        _tenantId = tenantId;
    }

    public void Create()
    {
        CreatePart1ProofValues();
    }

    private void CreatePart1ProofValues()
    {
        foreach (var value in _values)
        {
            var current = _context.UserDocumentCategories
                .IgnoreQueryFilters()
                .Where(e => e.Name == value)
                .ToList();
            
            if (current.Count == 0)
            {
                _context.UserDocumentCategories.Add(new UserDocumentCategory { Name = value });
                _context.SaveChanges();
            }
        }
    }
}
