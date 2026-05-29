// src/SpaceLearning.Application/Features/SpaceObjects/Commands/AddMaterial/AddMaterialCommand.cs
using Domain.Enums;
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.AddMaterial;

public sealed record AddMaterialCommand(
    Guid SpaceObjectId,
    string Title,
    ContentType ContentType,
    string? Url,
    string? MarkdownContent,
    int? DurationMinutes,
    int Order) : IRequest<Result<Guid>>;
