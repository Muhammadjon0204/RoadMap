// src/SpaceLearning.Infrastructure/Persistence/Configurations/UserProgressConfiguration.cs
using Domain.SpaceObjects;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

internal sealed class UserProgressConfiguration : IEntityTypeConfiguration<UserProgress>
{
    public void Configure(EntityTypeBuilder<UserProgress> builder)
    {
        builder.HasKey(up => up.Id);

        builder.Property(up => up.UserId).IsRequired();
        builder.Property(up => up.SpaceObjectId).IsRequired();

        builder.Property(up => up.Status)
            .IsRequired()
            .HasConversion<int>();

        builder.Property(up => up.StartedAt).IsRequired();
        builder.Property(up => up.LastAccessedAt).IsRequired();

        builder.HasIndex(up => new { up.UserId, up.SpaceObjectId })
            .IsUnique();

        builder.HasIndex(up => up.UserId);
    }
}
