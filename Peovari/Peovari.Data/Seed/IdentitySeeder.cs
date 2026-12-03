using Microsoft.AspNetCore.Identity;

namespace Peovari.Data.Seed
{
    public static class IdentitySeeder
    {
        public static async Task SeedAsync(
            UserManager<IdentityUser> userManager,
            RoleManager<IdentityRole> roleManager,
            string email,
            string password)
        {
            const string roleName = "Admin";

            // Create admin role
            if (!await roleManager.RoleExistsAsync(roleName))
            {
                var roleResult = await roleManager.CreateAsync(
                    new IdentityRole(roleName));

                if (!roleResult.Succeeded)
                {
                    throw new InvalidOperationException(
                        "Failed to create admin role.");
                }
            }

            // Find existing admin account
            var admin = await userManager.FindByEmailAsync(email);

            // Create admin account
            if (admin == null)
            {
                admin = new IdentityUser
                {
                    UserName = email,
                    Email = email,
                    EmailConfirmed = true
                };

                var result = await userManager.CreateAsync(
                    admin, password);

                if (!result.Succeeded)
                {
                    throw new InvalidOperationException(
                        string.Join(", ",
                            result.Errors.Select(x => x.Description)));
                }
            }

            // Assign admin role
            if (!await userManager.IsInRoleAsync(admin, roleName))
            {
                var result = await userManager.AddToRoleAsync(
                    admin, roleName);

                if (!result.Succeeded)
                {
                    throw new InvalidOperationException(
                        "Failed to assign admin role.");
                }
            }
        }
    }
}