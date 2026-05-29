// src/SpaceLearning.Infrastructure/Persistence/Configurations/SpaceObjectConfiguration.cs
using Domain.SpaceObjects;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

internal sealed class SpaceObjectConfiguration : IEntityTypeConfiguration<SpaceObject>
{
    public void Configure(EntityTypeBuilder<SpaceObject> builder)
    {
        builder.HasKey(so => so.Id);

        builder.Property(so => so.Title)
            .IsRequired()
            .HasMaxLength(200);

        builder.Property(so => so.Description)
            .IsRequired()
            .HasMaxLength(2000);

        builder.Property(so => so.Type)
            .IsRequired()
            .HasConversion<int>();

        builder.Property(so => so.Status)
            .IsRequired()
            .HasConversion<int>()
            .HasDefaultValue(Domain.Enums.SpaceObjectStatus.Locked);

        builder.Property(so => so.PhaseNumber)
            .IsRequired();

        builder.Property(so => so.OrderInPhase)
            .IsRequired();

        builder.Property(so => so.CoordinateX).IsRequired();
        builder.Property(so => so.CoordinateY).IsRequired();
        builder.Property(so => so.CoordinateZ).IsRequired();

        builder.Property(so => so.IconCode)
            .IsRequired()
            .HasMaxLength(100);

        builder.Property(so => so.Color)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(so => so.GlowColor)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(so => so.CreatedAt).IsRequired();
        builder.Property(so => so.UpdatedAt).IsRequired();
        builder.Property(so => so.IsPublished).IsRequired().HasDefaultValue(false);

        builder.HasIndex(so => new { so.PhaseNumber, so.OrderInPhase });
        builder.HasIndex(so => so.IsPublished);

        builder.HasMany(so => so.Materials)
            .WithOne()
            .HasForeignKey(m => m.SpaceObjectId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasMany(so => so.Prerequisites)
            .WithOne()
            .HasForeignKey(p => p.SpaceObjectId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
