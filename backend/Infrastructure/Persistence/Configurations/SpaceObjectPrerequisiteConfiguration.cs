// src/SpaceLearning.Infrastructure/Persistence/Configurations/SpaceObjectPrerequisiteConfiguration.cs
using Domain.SpaceObjects;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

internal sealed class SpaceObjectPrerequisiteConfiguration : IEntityTypeConfiguration<SpaceObjectPrerequisite>
{
    public void Configure(EntityTypeBuilder<SpaceObjectPrerequisite> builder)
    {
        builder.HasKey(p => p.Id);
        builder.Property(p => p.SpaceObjectId).IsRequired();
        builder.Property(p => p.RequiredSpaceObjectId).IsRequired();

        builder.HasIndex(p => new { p.SpaceObjectId, p.RequiredSpaceObjectId })
            .IsUnique();
    }
}
