// src/SpaceLearning.Infrastructure/Seeding/DataSeeder.cs
using Domain.Enums;
using Domain.SpaceObjects;
using Domain.Users;
using Infrastructure.Persistence;
using Infrastructure.Persistence.Configurations;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Infrastructure.Seeding;

public sealed class DataSeeder(ApplicationDbContext dbContext, ILogger<DataSeeder> logger)
{
    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        try
        {
            await dbContext.Database.MigrateAsync(cancellationToken);
            await SeedRolePermissionsAsync(cancellationToken);
            await SeedUsersAsync(cancellationToken);
            await SeedSpaceObjectsAsync(cancellationToken);
            await dbContext.SaveChangesAsync(cancellationToken);
            logger.LogInformation("Database seeding completed successfully.");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while seeding the database.");
            throw;
        }
    }

    private async Task SeedRolePermissionsAsync(CancellationToken ct)
    {
        var conn = dbContext.Database.GetDbConnection();
        await conn.OpenAsync(ct);

        await using (var checkCmd = conn.CreateCommand())
        {
            checkCmd.CommandText = "SELECT COUNT(*) FROM role_permissions";
            var count = (long)(await checkCmd.ExecuteScalarAsync(ct))!;
            if (count > 0)
            {
                await conn.CloseAsync();
                return;
            }
        }

        var pairs = new List<(Guid roleId, Guid permissionId)>
        {
            (RoleConfiguration.StudentRoleId,    PermissionConfiguration.ViewContentId),
            (RoleConfiguration.InstructorRoleId, PermissionConfiguration.ViewContentId),
            (RoleConfiguration.InstructorRoleId, PermissionConfiguration.ManageContentId),
            (RoleConfiguration.AdminRoleId,      PermissionConfiguration.ViewContentId),
            (RoleConfiguration.AdminRoleId,      PermissionConfiguration.ManageContentId),
            (RoleConfiguration.AdminRoleId,      PermissionConfiguration.PublishContentId),
            (RoleConfiguration.AdminRoleId,      PermissionConfiguration.ViewUsersId),
            (RoleConfiguration.AdminRoleId,      PermissionConfiguration.ManageUsersId),
            (RoleConfiguration.AdminRoleId,      PermissionConfiguration.ViewAnalyticsId),
        };

        foreach (var (roleId, permissionId) in pairs)
        {
            await using var insertCmd = conn.CreateCommand();
            insertCmd.CommandText =
                $"INSERT INTO role_permissions (role_id, permission_id) VALUES ('{roleId}', '{permissionId}') ON CONFLICT DO NOTHING";
            await insertCmd.ExecuteNonQueryAsync(ct);
        }

        await conn.CloseAsync();
    }

    private async Task SeedUsersAsync(CancellationToken ct)
    {
        if (await dbContext.Users.AnyAsync(ct)) return;

        var adminHash   = BCrypt.Net.BCrypt.HashPassword("Admin123!",   BCrypt.Net.BCrypt.GenerateSalt(12));
        var studentHash = BCrypt.Net.BCrypt.HashPassword("Student123!", BCrypt.Net.BCrypt.GenerateSalt(12));

        var admin = User.Create(
            Guid.Parse("10000000-0000-0000-0000-000000000001"),
            "admin@space.dev", adminHash, "Admin", "User",
            RoleConfiguration.AdminRoleId).Value;

        var student = User.Create(
            Guid.Parse("10000000-0000-0000-0000-000000000002"),
            "student@space.dev", studentHash, "Student", "User",
            RoleConfiguration.StudentRoleId).Value;

        await dbContext.Users.AddRangeAsync([admin, student], ct);
    }

    private async Task SeedSpaceObjectsAsync(CancellationToken ct)
    {
        if (await dbContext.SpaceObjects.AnyAsync(ct)) return;

        var ids = Enumerable.Range(1, 10)
            .Select(i => Guid.Parse($"20000000-0000-0000-0000-{i:D12}"))
            .ToArray();

        var objects = new[]
        {
            CreateSeedObject(ids[0], "Среда и SDK",        "Настройка среды разработки .NET и SDK", SpaceObjectType.Planet,      1, 1, -400,  100, -200, "planet",    "#4FC3F7", "#81D4FA", true),
            CreateSeedObject(ids[1], "Синтаксис",          "Основы синтаксиса языка C#",             SpaceObjectType.Star,        1, 2, -200,  150, -100, "star",      "#FFF176", "#FFEE58", true),
            CreateSeedObject(ids[2], "Типы данных",        "Примитивные и ссылочные типы данных",     SpaceObjectType.Planet,      1, 3,    0,   80,   50, "planet",    "#A5D6A7", "#66BB6A", true),
            CreateSeedObject(ids[3], "Операторы",          "Арифметические и логические операторы",   SpaceObjectType.NeutronStar, 1, 4,  200,  200, -150, "neutron",   "#CE93D8", "#AB47BC", false),
            CreateSeedObject(ids[4], "Управление потоком", "if/else, switch, циклы",                  SpaceObjectType.Planet,      1, 5,  400,  120,  100, "planet",    "#FFCC80", "#FFA726", false),
            CreateSeedObject(ids[5], "Классы",             "Объявление классов и членов",             SpaceObjectType.Star,        2, 1,  150, -100, -300, "star",      "#80DEEA", "#26C6DA", false),
            CreateSeedObject(ids[6], "Интерфейсы",         "Интерфейсы и контракты",                  SpaceObjectType.Planet,      2, 2,  350,  -50, -250, "planet",    "#BCAAA4", "#8D6E63", false),
            CreateSeedObject(ids[7], "Наследование",       "Иерархия классов и наследование",         SpaceObjectType.BlackHole,   2, 3,  550, -150, -100, "blackhole", "#37474F", "#546E7A", false),
            CreateSeedObject(ids[8], "Полиморфизм",        "Переопределение и перегрузка методов",    SpaceObjectType.NeutronStar, 2, 4,  700,  -80, -200, "neutron",   "#EF9A9A", "#EF5350", false),
            CreateSeedObject(ids[9], "Generics",           "Обобщённые типы и методы",                SpaceObjectType.Nebula,      2, 5,  900, -200,  -50, "nebula",    "#B39DDB", "#7E57C2", false),
        };

        objects[1].AddPrerequisite(ids[0]);
        objects[2].AddPrerequisite(ids[1]);
        objects[3].AddPrerequisite(ids[2]);
        objects[4].AddPrerequisite(ids[3]);
        objects[5].AddPrerequisite(ids[4]);
        objects[6].AddPrerequisite(ids[5]);
        objects[7].AddPrerequisite(ids[6]);
        objects[8].AddPrerequisite(ids[7]);
        objects[9].AddPrerequisite(ids[8]);

        await dbContext.SpaceObjects.AddRangeAsync(objects, ct);
    }

    private static SpaceObject CreateSeedObject(
        Guid id, string title, string description,
        SpaceObjectType type, int phase, int order,
        double x, double y, double z,
        string icon, string color, string glowColor, bool publish)
    {
        var so = SpaceObject.Create(id, title, description, type, phase, order, x, y, z, icon, color, glowColor).Value;
        if (publish) so.Publish();
        return so;
    }
}
