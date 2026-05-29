// src/SpaceLearning.Application/Features/Authentication/Commands/Login/LoginCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Authentication.Commands.Login;

internal sealed class LoginCommandHandler(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IJwtProvider jwtProvider,
    IApplicationDbContext dbContext)
    : IRequestHandler<LoginCommand, Result<LoginResponse>>
{
    public async Task<Result<LoginResponse>> Handle(LoginCommand request, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByEmailAsync(request.Email, cancellationToken);
        if (user is null)
            return Result.Failure<LoginResponse>(DomainErrors.User.InvalidCredentials);

        if (!user.IsActive)
            return Result.Failure<LoginResponse>(DomainErrors.User.Deactivated);

        if (!passwordHasher.Verify(user.PasswordHash, request.Password))
            return Result.Failure<LoginResponse>(DomainErrors.User.InvalidCredentials);

        var role = await dbContext.Roles
            .AsNoTracking()
            .Include(r => r.Permissions)
            .FirstOrDefaultAsync(r => r.Id == user.RoleId, cancellationToken);

        var permissions = role?.Permissions.Select(p => p.Name) ?? [];
        var token = jwtProvider.Generate(user, permissions);
        var expiresAt = DateTime.UtcNow.AddMinutes(60);
        var roleName = role?.Name ?? string.Empty;

        return Result.Success(new LoginResponse(token, expiresAt, user.Id, roleName));
    }
}
