// src/SpaceLearning.Infrastructure/Repositories/SpaceObjectRepository.cs
using Application.Abstractions.Repositories;
using Domain.SpaceObjects;
using Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories;

internal sealed class SpaceObjectRepository(ApplicationDbContext dbContext) : ISpaceObjectRepository
{
    public async Task<SpaceObject?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        await dbContext.SpaceObjects
            .AsNoTracking()
            .Include(so => so.Materials)
            .Include(so => so.Prerequisites)
            .FirstOrDefaultAsync(so => so.Id == id, cancellationToken);

    public async Task<List<SpaceObject>> GetGalaxySpiralAsync(Guid userId, CancellationToken cancellationToken = default) =>
        await dbContext.SpaceObjects
            .AsNoTracking()
            .Include(so => so.Materials)
            .Include(so => so.Prerequisites)
            .Where(so => so.IsPublished)
            .OrderBy(so => so.PhaseNumber)
            .ThenBy(so => so.OrderInPhase)
            .ToListAsync(cancellationToken);

    public async Task<List<SpaceObject>> GetByPhaseAsync(int phase, CancellationToken cancellationToken = default) =>
        await dbContext.SpaceObjects
            .AsNoTracking()
            .Where(so => so.PhaseNumber == phase && so.IsPublished)
            .OrderBy(so => so.OrderInPhase)
            .ToListAsync(cancellationToken);

    public async Task<List<SpaceObject>> GetPublishedAsync(CancellationToken cancellationToken = default) =>
        await dbContext.SpaceObjects
            .AsNoTracking()
            .Where(so => so.IsPublished)
            .OrderBy(so => so.PhaseNumber)
            .ThenBy(so => so.OrderInPhase)
            .ToListAsync(cancellationToken);

    public async Task<List<SpaceObject>> GetAllAsync(int page, int pageSize, CancellationToken cancellationToken = default) =>
        await dbContext.SpaceObjects
            .AsNoTracking()
            .Include(so => so.Materials)
            .Include(so => so.Prerequisites)
            .OrderBy(so => so.PhaseNumber)
            .ThenBy(so => so.OrderInPhase)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

    public async Task<int> CountAsync(CancellationToken cancellationToken = default) =>
        await dbContext.SpaceObjects.CountAsync(cancellationToken);

    public async Task AddAsync(SpaceObject spaceObject, CancellationToken cancellationToken = default) =>
        await dbContext.SpaceObjects.AddAsync(spaceObject, cancellationToken);

    public void Update(SpaceObject spaceObject) =>
        dbContext.SpaceObjects.Update(spaceObject);

    public void Remove(SpaceObject spaceObject) =>
        dbContext.SpaceObjects.Remove(spaceObject);
}
