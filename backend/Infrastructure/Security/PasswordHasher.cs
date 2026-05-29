// src/SpaceLearning.Infrastructure/Security/PasswordHasher.cs
using Application.Abstractions;

namespace Infrastructure.Security;

internal sealed class PasswordHasher : IPasswordHasher
{
    public string Hash(string password) =>
        BCrypt.Net.BCrypt.HashPassword(password, BCrypt.Net.BCrypt.GenerateSalt(12));

    public bool Verify(string hash, string input) =>
        BCrypt.Net.BCrypt.Verify(input, hash);
}
