using System.Collections.Generic;
using System.Linq;
using Microsoft.EntityFrameworkCore;
using SelfRep.Models.LegalProcess;

namespace SelfRep.EntityFrameworkCore.Seed.LegalProcess;

public class DefaultLegalProcessCreator
{
    private readonly SelfRepDbContext _context;
    public DefaultLegalProcessCreator(SelfRepDbContext context)
    {
        _context = context;
    }
    
    public void Create()
    {
        CreateLegalProcess();
    }

    private void CreateLegalProcess()
    {
        List<string> legalProcessList = new List<string>()
        {
            "Court Application",
            "Cohabitation Prenuptial Agreement",
            "Separation Agreement",
            "Divorce"
        };

        foreach (var legalProcess in legalProcessList)
        {
            AddIfNotExists(legalProcess);
            _context.SaveChanges();
        }
    }
    
    private void AddIfNotExists(string legalProcess)
    {
        var legalProcessFound = _context.Process.IgnoreQueryFilters().FirstOrDefault(x => x.Name == legalProcess);
        if (legalProcessFound == null)
            _context.Add(new Process() { Name = legalProcess});
    }
}
