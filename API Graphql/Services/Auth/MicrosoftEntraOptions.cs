using Microsoft.Extensions.Configuration;

namespace Services.Auth
{
    public sealed class MicrosoftEntraOptions
    {
        public const string ProviderName = "MicrosoftEntra";
        public const string MultiTenantAuthority = "common";

        private MicrosoftEntraOptions(
            bool enabled,
            string tenantId,
            string clientId,
            string audience,
            string requiredScope,
            string allowedDomain,
            int maxTokenLength)
        {
            Enabled = enabled;
            TenantId = tenantId;
            ClientId = clientId;
            Audience = audience;
            RequiredScope = requiredScope;
            AllowedDomain = allowedDomain;
            MaxTokenLength = maxTokenLength;
        }

        public bool Enabled { get; }
        public string TenantId { get; }
        public string ClientId { get; }
        public string Audience { get; }
        public string RequiredScope { get; }
        public string AllowedDomain { get; }
        public int MaxTokenLength { get; }
        public bool IsMultiTenant =>
            string.Equals(
                TenantId,
                MultiTenantAuthority,
                StringComparison.Ordinal);
        public string Authority => $"https://login.microsoftonline.com/{TenantId}/v2.0";
        public string MetadataAddress => $"{Authority}/.well-known/openid-configuration";

        // tenantId -> exige GUID no vacío -> permite cualquier tenant con common o solo el configurado
        public bool AllowsTenant(string tenantId)
        {
            if (!Guid.TryParse(tenantId, out Guid parsedTenantId) ||
                parsedTenantId == Guid.Empty)
            {
                return false;
            }

            return IsMultiTenant ||
                string.Equals(
                    parsedTenantId.ToString("D"),
                    TenantId,
                    StringComparison.OrdinalIgnoreCase);
        }

        // EntraId -> valida y acota opciones si Enabled es true -> MaxTokenLength entre 1024 y 65536
        public static MicrosoftEntraOptions FromConfiguration(IConfiguration configuration)
        {
            bool enabled = bool.TryParse(
                configuration["EntraId:Enabled"],
                out bool configuredEnabled) && configuredEnabled;
            if (!enabled)
            {
                return new MicrosoftEntraOptions(
                    false,
                    string.Empty,
                    string.Empty,
                    string.Empty,
                    string.Empty,
                    string.Empty,
                    16_384);
            }

            string tenantId = ReadTenantAuthority(configuration);
            string clientId = ReadRequiredGuid(configuration, "EntraId:ClientId");
            string audience = configuration["EntraId:Audience"]?.Trim() ?? clientId;
            string requiredScope = ReadRequired(configuration, "EntraId:RequiredScope");
            string allowedDomain = ReadRequired(configuration, "EntraId:AllowedDomain")
                .TrimStart('@')
                .ToLowerInvariant();
            int maxTokenLength = int.TryParse(
                configuration["EntraId:MaxTokenLength"],
                out int configuredMaxTokenLength)
                ? configuredMaxTokenLength
                : 16_384;

            if (audience.Length > 256)
                throw new InvalidOperationException("EntraId:Audience exceeds 256 characters.");
            if (requiredScope.Length > 128 || requiredScope.Any(char.IsWhiteSpace))
                throw new InvalidOperationException("EntraId:RequiredScope must be one bounded scope value.");
            if (allowedDomain.Length > 150 || allowedDomain.Contains('/') || !allowedDomain.Contains('.'))
                throw new InvalidOperationException("EntraId:AllowedDomain is invalid.");
            if (maxTokenLength is < 1_024 or > 65_536)
                throw new InvalidOperationException("EntraId:MaxTokenLength must be between 1024 and 65536.");

            return new MicrosoftEntraOptions(
                true,
                tenantId,
                clientId,
                audience,
                requiredScope,
                allowedDomain,
                maxTokenLength);
        }

        // configuration y key -> recorta espacios y exige un valor -> cadena obligatoria
        private static string ReadRequired(IConfiguration configuration, string key)
        {
            string? value = configuration[key]?.Trim();
            return string.IsNullOrWhiteSpace(value)
                ? throw new InvalidOperationException($"{key} is required when EntraId is enabled.")
                : value;
        }

        // valor obligatorio -> exige un GUID no vacío -> cadena en formato D
        private static string ReadRequiredGuid(IConfiguration configuration, string key)
        {
            string value = ReadRequired(configuration, key);
            return Guid.TryParse(value, out Guid parsed) && parsed != Guid.Empty
                ? parsed.ToString("D")
                : throw new InvalidOperationException($"{key} must be a non-empty GUID.");
        }

        // EntraId:TenantId -> admite common o un GUID no vacío -> autoridad normalizada
        private static string ReadTenantAuthority(IConfiguration configuration)
        {
            const string key = "EntraId:TenantId";
            string value = ReadRequired(configuration, key);
            if (string.Equals(
                value,
                MultiTenantAuthority,
                StringComparison.OrdinalIgnoreCase))
            {
                return MultiTenantAuthority;
            }

            return Guid.TryParse(value, out Guid parsed) && parsed != Guid.Empty
                ? parsed.ToString("D")
                : throw new InvalidOperationException(
                    $"{key} must be a non-empty GUID or '{MultiTenantAuthority}'.");
        }
    }
}
