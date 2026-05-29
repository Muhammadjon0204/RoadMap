// src/SpaceLearning.Application/Features/SpaceObjects/Commands/CreateSpaceObject/CreateSpaceObjectCommand.cs
using Domain.Enums;
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.CreateSpaceObject;

public sealed record CreateSpaceObjectCommand(
    string Title,
    string Description,
    SpaceObjectType Type,
    int PhaseNumber,
    int OrderInPhase,
    double CoordinateX,
    double CoordinateY,
    double CoordinateZ,
    string IconCode,
    string Color,
    string GlowColor) : IRequest<Result<CreateSpaceObjectResponse>>;
