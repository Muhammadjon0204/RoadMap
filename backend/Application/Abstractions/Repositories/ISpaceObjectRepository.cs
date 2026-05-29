// src/SpaceLearning.Application/Abstractions/Repositories/ISpaceObjectRepository.cs
using Domain.SpaceObjects;

namespace Application.Abstractions.Repositories;

public interface ISpaceObjectRepository
{
    Task<SpaceObject?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<List<SpaceObject>> GetGalaxySpiralAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<List<SpaceObject>> GetByPhaseAsync(int phase, CancellationToken cancellationToken = default);
    Task<List<SpaceObject>> GetPublishedAsync(CancellationToken cancellationToken = default);
    Task<List<SpaceObject>> GetAllAsync(int page, int pageSize, CancellationToken cancellationToken = default);
    Task<int> CountAsync(CancellationToken cancellationToken = default);
    Task AddAsync(SpaceObject spaceObject, CancellationToken cancellationToken = default);
    void Update(SpaceObject spaceObject);
    void Remove(SpaceObject spaceObject);
}
