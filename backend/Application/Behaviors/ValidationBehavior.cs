// src/SpaceLearning.Application/Behaviors/ValidationBehavior.cs
using Domain.Shared;
using FluentValidation;
using MediatR;

namespace Application.Behaviors;

public sealed class ValidationBehavior<TRequest, TResponse>(IEnumerable<IValidator<TRequest>> validators)
    : IPipelineBehavior<TRequest, TResponse>
    where TRequest : IRequest<TResponse>
    where TResponse : Result
{
    public async Task<TResponse> Handle(
        TRequest request,
        RequestHandlerDelegate<TResponse> next,
        CancellationToken cancellationToken)
    {
        if (!validators.Any())
            return await next();

        var context = new ValidationContext<TRequest>(request);
        var validationResults = await Task.WhenAll(
            validators.Select(v => v.ValidateAsync(context, cancellationToken)));

        var failures = validationResults
            .SelectMany(r => r.Errors)
            .Where(f => f is not null)
            .Select(f => new ValidationError(f.PropertyName, f.ErrorMessage))
            .Distinct()
            .ToArray();

        if (failures.Length == 0)
            return await next();

        return CreateValidationResult<TResponse>(failures);
    }

    private static TResult CreateValidationResult<TResult>(ValidationError[] errors)
        where TResult : Result
    {
        if (typeof(TResult) == typeof(Result))
            return (ValidationResult.WithErrors(errors) as TResult)!;

        var validationResultType = typeof(ValidationResult<>)
            .MakeGenericType(typeof(TResult).GenericTypeArguments[0]);

        var result = Activator.CreateInstance(
            validationResultType,
            System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance,
            null,
            [errors],
            null);

        return (result as TResult)!;
    }
}
