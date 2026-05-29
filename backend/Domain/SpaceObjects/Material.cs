// src/SpaceLearning.Domain/SpaceObjects/Material.cs
using Domain.Enums;
using Domain.Primitives;

namespace Domain.SpaceObjects;

public sealed class Material : Entity
{
    private Material() { }

    public Material(
        Guid id,
        Guid spaceObjectId,
        string title,
        ContentType contentType,
        string? url,
        string? markdownContent,
        int? durationMinutes,
        int order) : base(id)
    {
        SpaceObjectId = spaceObjectId;
        Title = title;
        ContentType = contentType;
        Url = url;
        MarkdownContent = markdownContent;
        DurationMinutes = durationMinutes;
        Order = order;
    }

    public Guid SpaceObjectId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public ContentType ContentType { get; private set; }
    public string? Url { get; private set; }
    public string? MarkdownContent { get; private set; }
    public int? DurationMinutes { get; private set; }
    public int Order { get; private set; }
}
