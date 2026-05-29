// src/SpaceLearning.Application/Features/Progress/Commands/StartSpaceObject/StartSpaceObjectCommand.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.Progress.Commands.StartSpaceObject;

public sealed record StartSpaceObjectCommand(Guid UserId, Guid SpaceObjectId) : IRequest<Result>;
