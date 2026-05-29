// src/SpaceLearning.Domain/Shared/ValidationResult.cs
namespace Domain.Shared;

public sealed class ValidationResult : Result
{
    private ValidationResult(ValidationError[] errors)
        : base(false, ValidationError.ValidationFailed) =>
        Errors = errors;

    public ValidationError[] Errors { get; }

    public static ValidationResult WithErrors(ValidationError[] errors) => new(errors);
}

public sealed class ValidationResult<TValue> : Result<TValue>
{
    private ValidationResult(ValidationError[] errors)
        : base(default!, false, ValidationError.ValidationFailed) =>
        Errors = errors;

    public ValidationError[] Errors { get; }

    public static ValidationResult<TValue> WithErrors(ValidationError[] errors) => new(errors);
}

public sealed record ValidationError(string PropertyName, string ErrorMessage)
{
    public static readonly Error ValidationFailed = new("Validation.Failed", "One or more validation errors occurred.");
}
