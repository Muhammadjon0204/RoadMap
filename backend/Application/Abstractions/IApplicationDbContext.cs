// src/SpaceLearning.Application/Abstractions/IApplicationDbContext.cs
using Domain.SpaceObjects;
using Domain.Users;
using Microsoft.EntityFrameworkCore;

namespace Application.Abstractions;

public interface IApplicationDbContext
{
    DbSet<User> Users { get; }
    DbSet<Role> Roles { get; }
    DbSet<Permission> Permissions { get; }
    DbSet<SpaceObject> SpaceObjects { get; }
    DbSet<Material> Materials { get; }
    DbSet<UserProgress> UserProgresses { get; }

    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
