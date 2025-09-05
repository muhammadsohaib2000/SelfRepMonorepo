using Abp.Application.Features;
using Abp.Localization;
using Abp.Zero.EntityFrameworkCore;
using EntityFrameworkCore.EncryptColumn.Extension;
using EntityFrameworkCore.EncryptColumn.Interfaces;
using EntityFrameworkCore.EncryptColumn.Util;
using Microsoft.EntityFrameworkCore;
using SelfRep.Authorization.Roles;
using SelfRep.Authorization.Users;
using SelfRep.Models;
using SelfRep.Models.Financial;
using SelfRep.Models.Financial.Assets;
using SelfRep.Models.Financial.DisposedOfProperty;
using SelfRep.Models.Financial.Earners;
using SelfRep.Models.Financial.ExcludedProperties;
using SelfRep.Models.Financial.Expenses;
using SelfRep.Models.Financial.Income;
using SelfRep.Models.Financial.Liabilities;
using SelfRep.Models.Financial.LiabilitiesOnMarriage;
using SelfRep.Models.Questions;
using SelfRep.Models.Questions.EmploymentType;
using SelfRep.MultiTenancy;
using SelfRep.Stripe.Connector.Models.Payment;
using SelfRep.Models.SupportVideo;
using BankAccount = SelfRep.Models.Financial.Assets.BankAccount;
using SelfRep.Models.DocumentManager;
using SelfRep.ChatModule.Models;
using SelfRep.Models.Judicial;
using SelfRep.Models.LegalProcess;
using SelfRep.Models.CouponSubscriptions;
using SelfRep.Models.ChildSupport;
using SelfRep.Models.FamilyLaw;
using SelfRep.Models.ClaimDivorce;
using SelfRep.Models.Lawyers;

namespace SelfRep.EntityFrameworkCore
{
    public class SelfRepDbContext : AbpZeroDbContext<Tenant, Role, User, SelfRepDbContext>
    {
        /* Define a DbSet for each entity of the application */
        public DbSet<TodoTask> Tasks { get; set; }
        public DbSet<ProfileView> Profiles { get; set; }
        public DbSet<Children> Children { get; set; }
        public DbSet<Spouse> Spouse { get; set; }
        public DbSet<ExSpouse> ExSpouse { get; set; }
        public DbSet<Employee> Employee { get; set; }
        public DbSet<NotEmployee> NotEmployee { get; set; }
        public DbSet<Company> Company { get; set; }

        public DbSet<Documents> Documents { get; set; }
        public DbSet<DocumentTags> DocumentTags { get; set; }

        public DbSet<Process> Process { get; set; }

        public DbSet<GeneralInformation> GeneralInformation { get; set; }
        public DbSet<AddressInformation> AddressInformation { get; set; }
        public DbSet<PreviousCourtInformation> PreviousCourtInformation { get; set; }
        public DbSet<ExSpouseInformation> ExSpouseInformation { get; set; }
        public DbSet<SpouseInformation> SpouseInformation { get; set; }
        public DbSet<EmploymentInformation> EmploymentInformation { get; set; }
        public DbSet<ChildrenInformation> ChildrenInformation { get; set; }

        public DbSet<EmploymentTypeSelfEmployee> EmploymentTypeSelfEmployee { get; set; }
        public DbSet<EmploymentTypeEmployee> EmploymentTypeEmployee { get; set; }
        public DbSet<EmploymentTypeNotEmployed> EmploymentTypeNotEmployed { get; set; }
        public DbSet<EmploymentTypeRetired> EmploymentTypeRetired { get; set; }

        public DbSet<QuestionControl> QuestionControl { get; set; }

        //ChildSupport
        public DbSet<ChildResponsible> ChildResponsible { get; set; }
        public DbSet<ChildResponsibleDetails> ChildResponsibleDetails { get; set; }
        public DbSet<ChildDecisions> ChildDecisions { get; set; }
        public DbSet<FamilyLawAct> FamilyLawAct { get; set; }
        public DbSet<ChildExpenses> ChildExpenses { get; set; }

        public DbSet<Claims> Claims { get; set; }
        public DbSet<OtherClaims> OtherClaims { get; set; }
        public DbSet<FamilyProperty> FamilyProperty { get; set; }
        public DbSet<Defence> Defence { get; set; }


        // Stripe Payments
        public DbSet<Payments> Payment { get; set; }
        public DbSet<PaymentCustomer> PaymentCustomer { get; set; }
        public DbSet<Stripe.Connector.Models.Payment.Subscription> Subcription { get; set; }

        public DbSet<Registration> Registration { get; set; }
        // ....

        // Support videos
        public DbSet<SupportVideo> SupportVideos { get; set; }
        // ....

        // Financial information :: Part 1 :: Income
        public DbSet<IncomeInformation> IncomeInformation { get; set; }
        public DbSet<IncomeSource> IncomeSources { get; set; }
        public DbSet<OtherBenefit> OtherBenefits { get; set; }
        public DbSet<Last3Incomes> last3Incomes { get; set; }

        // Financial information :: Part 2 ::  Expenses
        public DbSet<ChildCare> ChildCares { get; set; }
        public DbSet<Health> Healths { get; set; }
        public DbSet<Household> Households { get; set; }
        public DbSet<Housing> Housings { get; set; }
        public DbSet<MonthlyDeductions> MonthlyDeductions { get; set; }
        public DbSet<OtherExpenses> OtherExpenses { get; set; }
        public DbSet<PersonalExpenses> PersonalExpenses { get; set; }
        public DbSet<Transportation> Transportations { get; set; }
        public DbSet<Utilities> Utilities { get; set; }

        // Financial information :: Part 3 :: Other income earners
        public DbSet<OtherIncomeEarners> OtherIncomeEarners { get; set; }

        // Financial information :: Part 4 :: Assets
        public DbSet<AssetsInOutOntario> AssetsInOutOntario { get; set; }
        public DbSet<Land> Lands { get; set; }
        public DbSet<Property> Properties { get; set; }
        public DbSet<HouseholdAndVehicles> HouseholdAndVehicles { get; set; }
        public DbSet<HouseholdAndVehiclesDetails> HouseholdAndVehiclesDetails { get; set; }
        public DbSet<Vehicle> Vehicles { get; set; }
        public DbSet<VehicleDetails> VehicleDetails { get; set; }
        public DbSet<JewelryAndEquipment> JewelryAndEquipments { get; set; }
        public DbSet<JewelryAndEquipmentDetails> JewelryAndEquipmentsDetails { get; set; }
        public DbSet<SpecialItem> SpecialItems { get; set; }
        public DbSet<SpecialItemDetails> SpecialItemDetails { get; set; }
        public DbSet<BankAccount> BankAccounts { get; set; }
        public DbSet<BankAccountDetails> BankAccountDetails { get; set; }
        public DbSet<LifeAndDisability> LifeAndDisabilities { get; set; }
        public DbSet<LifeAndDisabilityDetails> LifeAndDisabilityDetails { get; set; }
        public DbSet<Business> Businesses { get; set; }
        public DbSet<BusinessDetails> BusinessDetails { get; set; }
        public DbSet<MoneyOwed> MoneyOwed { get; set; }
        public DbSet<MoneyOwedDetails> MoneyOwedDetails { get; set; }
        public DbSet<OtherProperty> OtherProperties { get; set; }
        public DbSet<OtherPropertyDetails> OtherPropertiesDetails { get; set; }

        // Financial information :: Part 5 :: Debts

        public DbSet<Liability> Liabilities { get; set; }
        public DbSet<LiabilityDetails> LiabilityDetails { get; set; }

        // Financial information :: Part 6 :: Property, debts and other liabilities on date of marriage

        public DbSet<LiabilityOnMarriage> LiabilitiesOnMarriage { get; set; }
        public DbSet<LiabilityOnMarriageDetails> LiabilitiesOnMarriageDetails { get; set; }
        
        // Financial information :: Part 7 :: Excluded property
        
        public DbSet<ExcludedProperty> ExcludedProperties { get; set; }
        public DbSet<ExcludedPropertyDetails> ExcludedPropertiesDetails { get; set; }

        // Financial information :: Part 8 :: Disposed-of property
        
        public DbSet<DisposedProperty> DisposedProperties { get; set; }
        public DbSet<DisposedPropertyDetails> DisposedPropertiesDetails { get; set; }
        
        // Documents :: User Document
        
        public DbSet<UserDocument> UserDocuments { get; set; }
        public DbSet<UserDocumentCategory> UserDocumentCategories { get; set; }
        public DbSet<DocSubscription> DocSubscriptions { get; set; }

        //ChatModule
        public DbSet<Messages> Messages { get; set; }
        public DbSet<Groups> Groups { get; set; }
        public DbSet<ConnectedUsers> ConnectedUsers{ get; set; }
        
        // Judicial Courts 
        public DbSet<Courts> Courts { get; set; }

        public DbSet<Coupons> Coupons { get; set; }

        public DbSet<Lawyer> Lawyers { get; set; }

        public DbSet<PaymentIntent> PaymentIntents { get; set; }
        public DbSet<PaymentMethod> PaymentMethods { get; set; }

        // ....
        private readonly IEncryptionProvider _encryptionProvider;

        public SelfRepDbContext(DbContextOptions<SelfRepDbContext> options)
            : base(options)
        {
            this._encryptionProvider = new GenerateEncryptionProvider("YourProjectNameManager00");
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            //Encryption of columns
            modelBuilder.UseEncryption(this._encryptionProvider);

            /* Abp related */
            modelBuilder.Entity<EditionFeatureSetting>()
                .HasOne(e => e.Edition)
                .WithMany()
                .HasForeignKey(e => e.EditionId)
                .IsRequired(false);
            /* Integer related, any integer that is smaller than 10485760 */
            modelBuilder.Entity<ApplicationLanguageText>()
                .Property(p => p.Value)
                .HasMaxLength(100);

            // Relationship :: EmploymentTypeEmployee <-> EmploymentType
            modelBuilder.Entity<EmploymentTypeEmployee>()
                .HasOne(e => e.EmploymentInformation)
                .WithOne(ei => ei.EmploymentTypeEmployee)
                .HasForeignKey<EmploymentInformation>(ei => ei.EmploymentTypeEmployeeId);

            // Relationship :: EmploymentTypeSelfEmployee <-> EmploymentType
            modelBuilder.Entity<EmploymentTypeSelfEmployee>()
                .HasOne(e => e.EmploymentInformation)
                .WithOne(ei => ei.EmploymentTypeSelfEmployee)
                .HasForeignKey<EmploymentInformation>(ei => ei.EmploymentTypeSelfEmployedId);

            // Relationship :: EmploymentTypeNotEmployed <-> EmploymentType
            modelBuilder.Entity<EmploymentTypeNotEmployed>()
                .HasOne(e => e.EmploymentInformation)
                .WithOne(ei => ei.EmploymentTypeNotEmployed)
                .HasForeignKey<EmploymentInformation>(ei => ei.EmploymentTypeNotEmployedId);

            // Relationship :: EmploymentTypeEmployee <-> EmploymentType
            modelBuilder.Entity<EmploymentTypeRetired>()
                .HasOne(e => e.EmploymentInformation)
                .WithOne(ei => ei.EmploymentTypeRetired)
                .HasForeignKey<EmploymentInformation>(ei => ei.EmploymentTypeRetiredId);

            /* SelfRep related */
            // modelBuilder.Entity<Land>().HasMany(e => e.Properties);
            // modelBuilder.Entity<HouseholdAndVehicles>().HasMany(e => e.Goods);
            // modelBuilder.Entity<Vehicles>().HasMany(e => e.VehicleList);
            // modelBuilder.Entity<JewelryAndEquipment>().HasMany(e => e.JewelryAndEquipmentList);
            // modelBuilder.Entity<BankAccount>().HasMany(e => e.BankAccounts);
            // modelBuilder.Entity<Business>().HasMany(e => e.BusinessList);
            // modelBuilder.Entity<LifeAndDisability>().HasMany(e => e.LifeAndDisabilitiesList);
            // modelBuilder.Entity<MoneyOwed>().HasMany(e => e.MoneyOwedList);
            // modelBuilder.Entity<OtherProperty>().HasMany(e => e.OtherPropertiesList);

            //...
            modelBuilder.Entity<Abp.Configuration.Setting>().Property(u => u.Value).HasMaxLength(2000000);
        }
    }
}
