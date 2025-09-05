using Abp.Application.Services;
using Abp.Domain.Repositories;
using SelfRep.Authorization.Users;
using SelfRep.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Contracts;
using SelfRep.Stripe.Connector.Dtos.Payment;
using SelfRep.Stripe.Connector.Models.Payment;

namespace SelfRep.Stripe.Connector.Application
{
    public class PaymentRegistrationAppService : ApplicationService, IPaymentRegistrationAppService
    {
        private readonly IRepository<Registration, long> _registrationRepository;
        public PaymentRegistrationAppService(
            IRepository<Registration, long> registrationRepository
            )
        {
            this._registrationRepository = registrationRepository;
        }

        public async Task<Registration?> AddRegistration(AddPaymentRegistrationDto input)
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }

            var registration = await _registrationRepository.InsertAsync(new Registration()
            {
                PaymentId = input.PaymentId,
                RegistrationDate = input.RegistrationDate,
                UserId = (long)AbpSession.UserId,
                TenantId = AbpSession.TenantId
            });
            return registration;
        }

        public async Task<List<PaymentRegistrationDto>> GetAllRegistrationForUser()
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }

            var registrations = await _registrationRepository.GetAllListAsync(x => x.UserId == AbpSession.UserId);
            return ObjectMapper.Map<List<PaymentRegistrationDto>>(registrations);
        }

        public async Task<bool> IsRegistered()
        {
            if (AbpSession.UserId is null)
            {
                throw new UnauthorizedAccessException();
            }
            var registration = await _registrationRepository.FirstOrDefaultAsync(x => x.UserId == AbpSession.UserId);

            return registration is not null;
        }
    }
}

