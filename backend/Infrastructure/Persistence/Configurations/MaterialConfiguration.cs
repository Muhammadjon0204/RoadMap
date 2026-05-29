// src/SpaceLearning.Infrastructure/Persistence/Configurations/MaterialConfiguration.cs
using Domain.SpaceObjects;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

internal sealed class MaterialConfiguration : IEntityTypeConfiguration<Material>
{
    public void Configure(EntityTypeBuilder<Material> builder)
    {
        builder.HasKey(m => m.Id);

        builder.Property(m => m.SpaceObjectId).IsRequired();

        builder.Property(m => m.Title)
            .IsRequired()
            .HasMaxLength(300);

        builder.Property(m => m.ContentType)
            .IsRequired()
            .HasConversion<int>();

        builder.Property(m => m.Url)
            .HasMaxLength(2048);

        builder.Property(m => m.MarkdownContent)
            .HasColumnType("text");

        builder.Property(m => m.Order)
            .IsRequired();
    }
}
