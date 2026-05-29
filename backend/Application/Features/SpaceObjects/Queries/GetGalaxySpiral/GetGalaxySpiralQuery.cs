// src/SpaceLearning.Application/Features/SpaceObjects/Queries/GetGalaxySpiral/GetGalaxySpiralQuery.cs
using Domain.Shared;
using MediatR;

namespace Application.Features.SpaceObjects.Queries.GetGalaxySpiral;

public sealed record GetGalaxySpiralQuery(Guid UserId) : IRequest<Result<List<SpaceObjectDto>>>;
