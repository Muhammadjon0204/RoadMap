// src/SpaceLearning.Application/Features/Authentication/Commands/Register/RegisterCommandHandler.cs
using Application.Abstractions;
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using Domain.Users;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Application.Features.Authentication.Commands.Register;

internal sealed class RegisterCommandHandler(
    IUserRepository userRepository,
    IPasswordHasher passwordHasher,
    IApplicationDbContext dbContext)
    : IRequestHandler<RegisterCommand, Result<RegisterResponse>>
{
    public async Task<Result<RegisterResponse>> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        var emailExists = await userRepository.ExistsAsync(request.Email, cancellationToken);
        if (emailExists)
            return Result.Failure<RegisterResponse>(DomainErrors.User.EmailAlreadyExists);

        var studentRole = await dbContext.Roles
            .AsNoTracking()
            .FirstOrDefaultAsync(r => r.Name == "Student", cancellationToken);

        if (studentRole is null)
            return Result.Failure<RegisterResponse>(DomainErrors.User.NotFound);

        var passwordHash = passwordHasher.Hash(request.Password);
        var userResult = User.Create(
            Guid.NewGuid(),
            request.Email,
            passwordHash,
            request.FirstName,
            request.LastName,
            studentRole.Id);

        if (userResult.IsFailure)
            return Result.Failure<RegisterResponse>(userResult.Error);

        await userRepository.AddAsync(userResult.Value, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);

        return Result.Success(new RegisterResponse(
            userResult.Value.Id,
            userResult.Value.Email,
            userResult.Value.FirstName,
            userResult.Value.LastName));
    }
}
