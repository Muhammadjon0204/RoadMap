// src/SpaceLearning.Application/Abstractions/IUnitOfWork.cs
using Microsoft.EntityFrameworkCore.Storage;

namespace Application.Abstractions;

public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
    Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default);
}
