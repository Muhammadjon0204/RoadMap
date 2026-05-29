// src/SpaceLearning.Application/Features/Authentication/Queries/GetCurrentUser/GetCurrentUserQueryHandler.cs
using Application.Abstractions.Repositories;
using Domain.Errors;
using Domain.Shared;
using MediatR;

namespace Application.Features.Authentication.Queries.GetCurrentUser;

internal sealed class GetCurrentUserQueryHandler(IUserRepository userRepository)
    : IRequestHandler<GetCurrentUserQuery, Result<UserDto>>
{
    public async Task<Result<UserDto>> Handle(GetCurrentUserQuery request, CancellationToken cancellationToken)
    {
        var user = await userRepository.GetByIdAsync(request.UserId, cancellationToken);
        if (user is null)
            return Result.Failure<UserDto>(DomainErrors.User.NotFound);

        var dto = new UserDto(
            user.Id,
            user.Email,
            user.FirstName,
            user.LastName,
            user.Role?.Name ?? string.Empty,
            user.CreatedAt,
            user.IsActive);

        return Result.Success(dto);
    }
}
