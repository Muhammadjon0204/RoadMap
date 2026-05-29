// src/SpaceLearning.Domain/Users/Role.cs
using Domain.Primitives;

namespace Domain.Users;

public sealed class Role : Entity
{
    private readonly List<Permission> _permissions = [];

    private Role() { }

    public Role(Guid id, string name) : base(id) => Name = name;

    public string Name { get; private set; } = string.Empty;
    public IReadOnlyList<Permission> Permissions => _permissions.AsReadOnly();

    public void AddPermission(Permission permission)
    {
        if (!_permissions.Any(p => p.Id == permission.Id))
            _permissions.Add(permission);
    }
}
