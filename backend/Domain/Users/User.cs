// src/SpaceLearning.Domain/Users/User.cs
using Domain.Primitives;
using Domain.Shared;
using Domain.Errors;

namespace Domain.Users;

public sealed class User : AggregateRoot
{
    private User() { }

    private User(
        Guid id,
        string email,
        string passwordHash,
        string firstName,
        string lastName,
        Guid roleId) : base(id)
    {
        Email = email;
        PasswordHash = passwordHash;
        FirstName = firstName;
        LastName = lastName;
        RoleId = roleId;
        CreatedAt = DateTime.UtcNow;
        IsActive = true;
    }

    public string Email { get; private set; } = string.Empty;
    public string PasswordHash { get; private set; } = string.Empty;
    public string FirstName { get; private set; } = string.Empty;
    public string LastName { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }
    public bool IsActive { get; private set; }
    public Guid RoleId { get; private set; }
    public Role? Role { get; private set; }

    public static Result<User> Create(
        Guid id,
        string email,
        string passwordHash,
        string firstName,
        string lastName,
        Guid roleId)
    {
        if (string.IsNullOrWhiteSpace(email))
            return Result.Failure<User>(DomainErrors.User.InvalidCredentials);

        var user = new User(id, email, passwordHash, firstName, lastName, roleId);
        return Result.Success(user);
    }

    public Result UpdateProfile(string firstName, string lastName)
    {
        if (string.IsNullOrWhiteSpace(firstName) || string.IsNullOrWhiteSpace(lastName))
            return Result.Failure(DomainErrors.User.InvalidCredentials);

        FirstName = firstName;
        LastName = lastName;
        return Result.Success();
    }

    public Result Deactivate()
    {
        if (!IsActive)
            return Result.Failure(DomainErrors.User.Deactivated);

        IsActive = false;
        return Result.Success();
    }
}
