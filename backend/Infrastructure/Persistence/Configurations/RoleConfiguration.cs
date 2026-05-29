// src/SpaceLearning.Infrastructure/Persistence/Configurations/RoleConfiguration.cs
using Domain.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

internal sealed class RoleConfiguration : IEntityTypeConfiguration<Role>
{
    public static readonly Guid StudentRoleId    = Guid.Parse("11111111-1111-1111-1111-111111111111");
    public static readonly Guid InstructorRoleId = Guid.Parse("22222222-2222-2222-2222-222222222222");
    public static readonly Guid AdminRoleId      = Guid.Parse("33333333-3333-3333-3333-333333333333");

    public void Configure(EntityTypeBuilder<Role> builder)
    {
        builder.HasKey(r => r.Id);

        builder.Property(r => r.Name)
            .IsRequired()
            .HasMaxLength(100);

        builder.HasMany(r => r.Permissions)
            .WithMany()
            .UsingEntity<Dictionary<string, object>>(
                "role_permissions",
                rp => rp.HasOne<Permission>().WithMany().HasForeignKey("permission_id"),
                rp => rp.HasOne<Role>().WithMany().HasForeignKey("role_id"));

        builder.HasData(
            new { Id = StudentRoleId,    Name = "Student" },
            new { Id = InstructorRoleId, Name = "Instructor" },
            new { Id = AdminRoleId,      Name = "Admin" });
    }
}
