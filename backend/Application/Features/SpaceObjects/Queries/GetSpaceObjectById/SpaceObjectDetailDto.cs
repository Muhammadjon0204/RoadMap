// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetSpaceObjectById/SpaceObjectDetailDto.cs
using Domain.Enums;

namespace Application.Features.SpaceObjects.Queries.GetSpaceObjectById;

public sealed record SpaceObjectDetailDto(
    Guid Id,
    string Title,
    string Description,
    SpaceObjectType Type,
    SpaceObjectStatus Status,
    int PhaseNumber,
    int OrderInPhase,
    double CoordinateX,
    double CoordinateY,
    double CoordinateZ,
    string IconCode,
    string Color,
    string GlowColor,
    bool IsPublished,
    DateTime? PublishedAt,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<MaterialDto> Materials);

public sealed record MaterialDto(
    Guid Id,
    string Title,
    ContentType ContentType,
    string? Url,
    string? MarkdownContent,
    int? DurationMinutes,
    int Order);
