// src/SpaceLearning.Application/Features/SpaceObjects/Commands/PublishSpaceObject/PublishSpaceObjectCommand.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.PublishSpaceObject;

public sealed record PublishSpaceObjectCommand(Guid SpaceObjectId) : IRequest<Result>;
