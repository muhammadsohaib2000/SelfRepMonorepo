using System;
using System.Collections.Generic;
using System.IO;
using System.Threading.Tasks;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using DocumentFormat.OpenXml.Office2010.Excel;
using Intuit.Ipp.Core.Configuration;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using SelfRep.Authorization;
using SelfRep.Business.DocumentManager.Dto;
using SelfRep.Models;

namespace SelfRep.Business.DocumentManager;

public class UserDocumentAppService : SelfRepAppServiceBase, IUserDocumentAppService
{
    private readonly IRepository<UserDocument, long> _userDocumentsRepository;
    private readonly IRepository<UserDocumentCategory, long> _userDocumentsCategoryRepository;

    private readonly IWebHostEnvironment _environment;
    private readonly IConfiguration _configuration;

    public string baseURL;

    public UserDocumentAppService(IRepository<UserDocument, 
        long> userDocumentsRepository, 
        IRepository<UserDocumentCategory, long> userDocumentsCategoryRepository, 
        IWebHostEnvironment environment, 
        IConfiguration configuration)
    {
        _userDocumentsRepository = userDocumentsRepository;
        _userDocumentsCategoryRepository = userDocumentsCategoryRepository;
        _environment = environment;
        _configuration = configuration;

        baseURL = _configuration.GetValue<string>("App:ServerRootAddress");
    }

    public async Task<ICollection<UserDocumentCategoryDto>> GetDocumentCategories()
    {
        var result = await _userDocumentsCategoryRepository.GetAllListAsync();
        return ObjectMapper.Map<List<UserDocumentCategoryDto>>(result);
    }

    #region Number 3 :: Proof of Income

    public async Task<ICollection<UserDocumentDto>> GetAllProofOfIncomeAsync()
    {
        if (!AbpSession.UserId.HasValue) return null;

        return await GetAllProofOfIncomeByUserId(AbpSession.UserId.Value);
    }

    public async Task<UserDocumentDto> CreateProofOfIncomeAsync(IFormFile document, string description)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var stream = new MemoryStream();
        await document.CopyToAsync(stream);

        var newEntity = new UserDocument
        {
            UserId = AbpSession.UserId.Value,
            Description = description,
            Section = DocumentSection.ProofOfIncome,
            Document = stream.ToArray(),
            Filename = document.FileName
        };

        var result = await _userDocumentsRepository.InsertAsync(newEntity);
        await this.CurrentUnitOfWork.SaveChangesAsync();
        await stream.DisposeAsync();

        return ObjectMapper.Map<UserDocumentDto>(result);
    }

    public async Task<UserDocumentDto> UpdateProofOfIncomeAsync(IFormFile document, string description, long id)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var element = await _userDocumentsRepository.FirstOrDefaultAsync(id);

        if (element == null) return null;

        if (document != null)
        {
            if (!string.IsNullOrEmpty(document.FileName))
            {
                var stream = new MemoryStream();
                await document.CopyToAsync(stream);
                element.Document = stream.ToArray();
                element.Filename = document.FileName;
                await stream.DisposeAsync();
            }
        }

        element.UserId = AbpSession.UserId.Value;
        element.Description = description;
        element.Section = DocumentSection.ProofOfIncome;

        var result = await _userDocumentsRepository.UpdateAsync(element);
        await this.CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<UserDocumentDto>(result);
    }

    public async Task<UserDocumentDto> UpdateProofOfIncomeWithoutFileAsync(string description, long id)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var element = await _userDocumentsRepository.FirstOrDefaultAsync(id);

        if (element == null) return null;

        element.UserId = AbpSession.UserId.Value;
        element.Description = description;
        element.Section = DocumentSection.ProofOfIncome;

        var result = await _userDocumentsRepository.UpdateAsync(element);
        await this.CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<UserDocumentDto>(result);
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<ICollection<UserDocumentDto>> GetAllProofOfIncomeByUserId(long userId)
    {
        var result = await _userDocumentsRepository.GetAllListAsync(e =>
                e.UserId == userId && e.Section == DocumentSection.ProofOfIncome);
        return ObjectMapper.Map<List<UserDocumentDto>>(result);
    }


    public async Task<string> OpenDocumentAsync(long documentId, long userId)
    {
        byte[] bytes;

        var path = _environment.WebRootPath;
        var FilesFolder = "Files";

        string FilePath = System.IO.Path.Combine(path, FilesFolder);

        if (!Directory.Exists(FilePath))
            Directory.CreateDirectory(FilePath);        

        var _doc = await _userDocumentsRepository.GetAsync(documentId);

        if (File.Exists(@FilePath + "/" + userId + _doc.Filename.Trim()))
            File.Delete(@FilePath + "/" + userId + _doc.Filename.Trim());

        bytes = (byte[])_doc.Document;
        System.IO.File.WriteAllBytes(@FilePath + "/" + userId + _doc.Filename.Trim(), bytes);

        return baseURL + @FilesFolder + "/" + userId + _doc.Filename.Trim();
    }

    [UnitOfWork]
    public async Task<bool> DeleteProofOfIncomeByUserId(long userId)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            try
            {
                var model = await _userDocumentsRepository.FirstOrDefaultAsync(x => x.UserId == userId);
                if (model == null) return false;
                await _userDocumentsRepository.DeleteAsync(model);
                await CurrentUnitOfWork.SaveChangesAsync();
                return true;
            }
            catch (System.Exception)
            {
                throw;
            }
        }
    }

    [UnitOfWork]
    public async Task<bool> DeleteProofOfIncomeById(long id)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            var model = await _userDocumentsRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId && x.Id == id);
            if (model == null) return false;
            await _userDocumentsRepository.DeleteAsync(model);
            await CurrentUnitOfWork.SaveChangesAsync();
            return true;
        }
    }

    #endregion

    #region Number 5 :: Required documents

    public async Task<ICollection<UserDocumentDto>> GetAllRequiredDocumentsAsync()
    {
        if (!AbpSession.UserId.HasValue) return null;

        return await GetAllRequiredDocumentsByUserId(AbpSession.UserId.Value);
    }

    public async Task<UserDocumentDto> CreateRequiredDocumentsAsync(IFormFile document, string description)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var stream = new MemoryStream();
        await document.CopyToAsync(stream);

        var newEntity = new UserDocument
        {
            UserId = AbpSession.UserId.Value,
            Description = description,
            Section = DocumentSection.RequiredDocuments,
            Document = stream.ToArray(),
            Filename = document.FileName
        };

        var result = await _userDocumentsRepository.InsertAsync(newEntity);
        await this.CurrentUnitOfWork.SaveChangesAsync();
        await stream.DisposeAsync();

        return ObjectMapper.Map<UserDocumentDto>(result);
    }

    public async Task<UserDocumentDto> UpdateRequiredDocumentsAsync(IFormFile document, string description, long id)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var element = await _userDocumentsRepository.FirstOrDefaultAsync(id);

        if (element == null) return null;

        if (document != null)
        {
            if (!string.IsNullOrEmpty(document.FileName))
            {
                var stream = new MemoryStream();
                await document.CopyToAsync(stream);
                element.Document = stream.ToArray();
                element.Filename = document.FileName;
                await stream.DisposeAsync();
            }
        }

        element.UserId = AbpSession.UserId.Value;
        element.Description = description;
        element.Section = DocumentSection.RequiredDocuments;

        var result = await _userDocumentsRepository.UpdateAsync(element);
        await this.CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<UserDocumentDto>(result);
    }

    public async Task<UserDocumentDto> UpdateRequiredDocumentsWithoutFileAsync(string description, long id)
    {
        if (!AbpSession.UserId.HasValue) return null;

        var element = await _userDocumentsRepository.FirstOrDefaultAsync(id);

        if (element == null) return null;

        element.UserId = AbpSession.UserId.Value;
        element.Description = description;
        element.Section = DocumentSection.RequiredDocuments;

        var result = await _userDocumentsRepository.UpdateAsync(element);
        await this.CurrentUnitOfWork.SaveChangesAsync();

        return ObjectMapper.Map<UserDocumentDto>(result);
    }

    [UnitOfWork]
    public async Task<bool> DeleteRequiredDocumentsById(long id)
    {
        using (CurrentUnitOfWork.DisableFilter(AbpDataFilters.MayHaveTenant))
        {
            var model = await _userDocumentsRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId && x.Id == id);
            if (model == null) return false;
            await _userDocumentsRepository.DeleteAsync(model);
            await CurrentUnitOfWork.SaveChangesAsync();
            return true;
        }
    }

    [AbpAuthorize(PermissionNames.Pages_Users)]
    public async Task<ICollection<UserDocumentDto>> GetAllRequiredDocumentsByUserId(long userId)
    {
        var result = await _userDocumentsRepository.GetAllListAsync(e =>
            e.UserId == userId && e.Section == DocumentSection.RequiredDocuments);
        return ObjectMapper.Map<List<UserDocumentDto>>(result);
    }
    

    #endregion
}
