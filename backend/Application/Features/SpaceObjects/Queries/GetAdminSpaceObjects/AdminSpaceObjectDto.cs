// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetAdminSpaceObjects/AdminSpaceObjectDto.cs
using Domain.Enums;

namespace Application.Features.SpaceObjects.Queries.GetAdminSpaceObjects;

public sealed record AdminSpaceObjectDto(
    Guid Id,
    string Title,
    string Description,
    SpaceObjectType Type,
    int PhaseNumber,
    int OrderInPhase,
    bool IsPublished,
    DateTime? PublishedAt,
    DateTime CreatedAt,
    int MaterialCount,
    int PrerequisiteCount);

public sealed record PagedResult<T>(
    List<T> Items,
    int TotalCount,
    int Page,
    int PageSize,
    int TotalPages);
