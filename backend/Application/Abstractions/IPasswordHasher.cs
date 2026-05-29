// src/SpaceLearning.Application/Abstractions/IPasswordHasher.cs
namespace Application.Abstractions;

public interface IPasswordHasher
{
    string Hash(string password);
    bool Verify(string hash, string input);
}
