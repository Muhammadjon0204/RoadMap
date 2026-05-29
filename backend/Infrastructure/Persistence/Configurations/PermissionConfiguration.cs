// src/SpaceLearning.Infrastructure/Persistence/Configurations/PermissionConfiguration.cs
using Application.Common.Constants;
using Domain.Users;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

internal sealed class PermissionConfiguration : IEntityTypeConfiguration<Permission>
{
    public static readonly Guid ViewContentId    = Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa");
    public static readonly Guid ManageContentId  = Guid.Parse("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb");
    public static readonly Guid PublishContentId = Guid.Parse("cccccccc-cccc-cccc-cccc-cccccccccccc");
    public static readonly Guid ViewUsersId      = Guid.Parse("dddddddd-dddd-dddd-dddd-dddddddddddd");
    public static readonly Guid ManageUsersId    = Guid.Parse("eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee");
    public static readonly Guid ViewAnalyticsId  = Guid.Parse("ffffffff-ffff-ffff-ffff-ffffffffffff");

    public void Configure(EntityTypeBuilder<Permission> builder)
    {
        builder.HasKey(p => p.Id);

        builder.Property(p => p.Name)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(p => p.Description)
            .IsRequired()
            .HasMaxLength(300);

        builder.HasData(
            new { Id = ViewContentId,    Name = Permissions.ViewContent,    Description = "Can view published content" },
            new { Id = ManageContentId,  Name = Permissions.ManageContent,  Description = "Can create and edit content" },
            new { Id = PublishContentId, Name = Permissions.PublishContent,  Description = "Can publish content" },
            new { Id = ViewUsersId,      Name = Permissions.ViewUsers,       Description = "Can view user list" },
            new { Id = ManageUsersId,    Name = Permissions.ManageUsers,     Description = "Can manage users" },
            new { Id = ViewAnalyticsId,  Name = Permissions.ViewAnalytics,   Description = "Can view analytics" });
    }
}
