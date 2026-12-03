namespace Peovari.Core.ServiceInterface
{
    public interface IEmailService
    {
        Task SendEmailAsync(
            string toEmail,
            string subject,
            string htmlBody);
    }
}