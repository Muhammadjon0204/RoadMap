// src/SpaceLearning.Application/Features/Progress/Commands/CompleteSpaceObject/CompleteSpaceObjectCommand.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.Progress.Commands.CompleteSpaceObject;

public sealed record CompleteSpaceObjectCommand(Guid UserId, Guid SpaceObjectId) : IRequest<Result>;
