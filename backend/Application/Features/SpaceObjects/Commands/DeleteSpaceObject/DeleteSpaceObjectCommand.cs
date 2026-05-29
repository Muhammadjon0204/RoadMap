// src/SpaceLearning.Application/Features/SpaceObjects/Commands/DeleteSpaceObject/DeleteSpaceObjectCommand.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Commands.DeleteSpaceObject;

public sealed record DeleteSpaceObjectCommand(Guid SpaceObjectId) : IRequest<Result>;
