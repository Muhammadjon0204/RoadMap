// src/SpaceLearning.Application/Features/SpaceObjects/Commands/CreateSpaceObject/CreateSpaceObjectResponse.cs
using Domain.Enums;

namespace Application.Features.SpaceObjects.Commands.CreateSpaceObject;

public sealed record CreateSpaceObjectResponse(
    Guid Id,
    string Title,
    SpaceObjectType Type,
    int PhaseNumber,
    int OrderInPhase);
