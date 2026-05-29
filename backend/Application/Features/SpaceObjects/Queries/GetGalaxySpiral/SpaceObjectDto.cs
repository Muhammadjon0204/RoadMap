// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetGalaxySpiral/SpaceObjectDto.cs
using Domain.Enums;

namespace Application.Features.SpaceObjects.Queries.GetGalaxySpiral;

public sealed record SpaceObjectDto(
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
    int MaterialCount,
    bool IsAccessible,
    bool IsPublished);
