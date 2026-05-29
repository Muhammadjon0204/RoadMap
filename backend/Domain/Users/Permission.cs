// src/SpaceLearning.Domain/Users/Permission.cs
using Domain.Primitives;

namespace Domain.Users;

public sealed class Permission : Entity
{
    private Permission() { }

    public Permission(Guid id, string name, string description) : base(id)
    {
        Name = name;
        Description = description;
    }

    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
}
