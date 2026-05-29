// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetSpaceObjectById/GetSpaceObjectByIdQuery.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Queries.GetSpaceObjectById;

public sealed record GetSpaceObjectByIdQuery(Guid SpaceObjectId, Guid UserId) : IRequest<Result<SpaceObjectDetailDto>>;
