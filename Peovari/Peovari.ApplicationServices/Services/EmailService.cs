using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Options;
using MimeKit;
using Peovari.Core.ServiceInterface;
using Peovari.Core.Settings;

namespace Peovari.ApplicationServices.Services
{
    public class EmailService : IEmailService
    {
        private readonly EmailSettings _settings;

        public EmailService(IOptions<EmailSettings> settings)
        {
            _settings = settings.Value;
        }

        public async Task SendEmailAsync(
            string toEmail,
            string subject,
            string htmlBody)
        {
            // Create email message
            var message = new MimeMessage();

            message.From.Add(new MailboxAddress(
                _settings.FromName,
                _settings.FromEmail));

            message.To.Add(MailboxAddress.Parse(toEmail));

            message.Subject = subject;

            // Create HTML body
            var bodyBuilder = new BodyBuilder
            {
                HtmlBody = htmlBody
            };

            message.Body = bodyBuilder.ToMessageBody();

            // Create SMTP client
            using var client = new SmtpClient();

            client.Timeout = 15000;

            var secureSocketOptions = _settings.UseStartTls
                ? SecureSocketOptions.StartTls
                : SecureSocketOptions.SslOnConnect;

            // Connect to SMTP server
            await client.ConnectAsync(
                _settings.Host,
                _settings.Port,
                secureSocketOptions);

            // Authenticate
            await client.AuthenticateAsync(
                _settings.Username,
                _settings.Password);

            // Send email
            await client.SendAsync(message);

            // Disconnect
            await client.DisconnectAsync(true);
        }
    }
}