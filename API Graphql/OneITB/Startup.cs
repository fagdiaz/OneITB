using System;
using System.IO;
using System.Net;
using System.Reflection;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.RateLimiting;
using System.Threading.Tasks;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using GraphQL.GraphQL;
using HotChocolate.Execution.Configuration;
using HotChocolate.Types;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Microsoft.Extensions.Logging;
using OneITB.GraphQL.Messaging;
using Microsoft.IdentityModel.Tokens;
using OneItb.Data;
using OneItb.Entities.Models;
using OneITB.GraphQL.Mutations;
using OneITB.Core.Services.Interfaces;
using Services.Accounts;
using Services.Users;
using Services.Social;
using Services.Messaging;
using OneITB.GraphQL.Subscriptions;
using OneItb.GraphQL.Authentication;
using Services.LinkPreviews;
using Services.Uploads;
using OneItb.GraphQL.Infrastructure;
using Services.Academic;
using Services.Notifications;
using Services.Siu;
using Services.Jobs;
using Services.Auth;
using OneItb.GraphQL.Services.Email;
using OneItb.GraphQL.Services.Storage;
using OneItb.GraphQL.Services.Security;
using StackExchange.Redis;

namespace OneItb.GraphQL
{
    public class Startup
    {
        public Startup(IConfiguration configuration, IWebHostEnvironment environment)
        {
            Configuration = configuration;
            Environment = environment;
        }

        public IConfiguration Configuration { get; }
        public IWebHostEnvironment Environment { get; }
        readonly string MyAllowSpecificOrigins = "_myAllowSpecificOrigins";
        private const string FixedWindowRateLimitPolicy = "fixed-window-per-ip";

        // This method gets called by the runtime. Use this method to add services to the container.
        // Configuración -> registra EF Core, GraphQL con límites, JWT y CORS -> IServiceCollection
        public void ConfigureServices(IServiceCollection services)
        {
            JwtTokenOptions jwtOptions = JwtTokenOptions.FromConfiguration(Configuration);
            PasswordHashingOptions passwordHashingOptions =
                PasswordHashingOptions.FromConfiguration(Configuration);
            MagicLinkDeliveryOptions magicLinkDeliveryOptions =
                MagicLinkDeliveryOptions.FromConfiguration(
                    Configuration,
                    Environment.IsProduction());
            MicrosoftEntraOptions microsoftEntraOptions =
                MicrosoftEntraOptions.FromConfiguration(Configuration);
            services.AddSingleton(new PublicRegistrationPolicy(
                Configuration["PublicRegistration:AllowedDomain"] ??
                Configuration["EntraId:AllowedDomain"]));

            services.AddControllers();
            services.AddHttpContextAccessor();
            services.AddHealthChecks()
                .AddCheck(
                    "self",
                    () => HealthCheckResult.Healthy("API process is alive."),
                    tags: new[] { "live" })
                .AddCheck<DatabaseReadinessHealthCheck>(
                    "database",
                    failureStatus: HealthStatus.Unhealthy,
                    tags: new[] { "ready" });
            ConfigureForwardedHeaders(services);
            services.AddRateLimiter(options =>
            {
                options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
                options.AddPolicy(FixedWindowRateLimitPolicy, httpContext =>
                {
                    string key = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
                    int permitLimit = Math.Max(1, Configuration.GetValue("RateLimiting:PermitLimit", 100));
                    int windowMinutes = Math.Max(1, Configuration.GetValue("RateLimiting:WindowMinutes", 1));

                    return RateLimitPartition.GetFixedWindowLimiter(
                        key,
                        _ => new FixedWindowRateLimiterOptions
                        {
                            PermitLimit = permitLimit,
                            Window = TimeSpan.FromMinutes(windowMinutes),
                            QueueLimit = 0,
                            AutoReplenishment = true
                        });
                });
            });
            if (Environment.IsDevelopment())
            {
                var keyDirectory = new DirectoryInfo(System.IO.Path.Combine(
                    Environment.ContentRootPath,
                    "App_Data",
                    "DataProtection-Keys-Development-v2"));
                keyDirectory.Create();

                services.AddDataProtection()
                    .SetApplicationName("OneITB23-Development")
                    .PersistKeysToFileSystem(keyDirectory);
            }
            services.AddCors(options =>
            {
                options.AddPolicy(MyAllowSpecificOrigins,
                builder =>
                {
                    string[] allowedOrigins = Configuration
                        .GetSection("Cors:AllowedOrigins")
                        .Get<string[]>() ?? new[] { "http://localhost:5173", "https://localhost:5173", "http://127.0.0.1:5173", "https://127.0.0.1:5173" };
                    builder
                        .WithOrigins(allowedOrigins)
                        .AllowAnyHeader()
                        .AllowAnyMethod();
                        // Note: AllowCredentials() intentionally omitted — JWT is in Authorization header, not cookies.
                });
            });

            services.AddSingleton<AuditSaveChangesInterceptor>();
            services.AddPooledDbContextFactory<OneItbContext>((serviceProvider, opt) =>
                opt.UseSqlServer(
                    Configuration.GetConnectionString("DefaultConnection"),
                    sql => sql
                        .MigrationsAssembly("Data")
                        .UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery))
                    .AddInterceptors(serviceProvider.GetRequiredService<AuditSaveChangesInterceptor>()));
            services.AddScoped<OneItbContext>(p => p.GetRequiredService<IDbContextFactory<OneItbContext>>().CreateDbContext());

            var graphQlBuilder = services.AddGraphQLServer()
                // HC 14 breaking change: RegisterDbContext(DbContextKind.Pooled) →
                // RegisterDbContextFactory<T>() — works with AddPooledDbContextFactory above.
                .RegisterDbContextFactory<OneItbContext>()
                .AddProjections()
                .AddFiltering()
                .AddSorting()
                .AddAuthorization()
                .AddErrorFilter<GraphQLErrorFilter>()
                .AddMaxExecutionDepthRule(Configuration.GetValue("GraphQL:MaxExecutionDepth", 15))
                .ModifyCostOptions(options =>
                {
                    options.MaxFieldCost = Configuration.GetValue("GraphQL:MaxFieldCost", 200000);
                    options.MaxTypeCost = Configuration.GetValue("GraphQL:MaxTypeCost", 200000);
                    options.EnforceCostLimits = true;
                })
                .ModifyParserOptions(options =>
                {
                    options.MaxAllowedNodes = Configuration.GetValue("GraphQL:MaxAllowedNodes", 50000);
                    options.MaxAllowedTokens = Configuration.GetValue("GraphQL:MaxAllowedTokens", 100000);
                    options.MaxAllowedFields = Configuration.GetValue("GraphQL:MaxAllowedFields", 20000);
                })
                .ModifyPagingOptions(options =>
                {
                    options.DefaultPageSize = Configuration.GetValue("GraphQL:DefaultPageSize", 20);
                    options.MaxPageSize = Configuration.GetValue("GraphQL:MaxPageSize", 50);
                    options.IncludeTotalCount = true;
                })
                .ModifyRequestOptions(opt =>
                    opt.IncludeExceptionDetails = Configuration.GetValue<bool>("GraphQL:IncludeExceptionDetails"))
                .AddQueryType<Query>()
                .AddMutationType<Mutation>()
                .AddSubscriptionType<Subscription>();

            ConfigureSubscriptionProvider(graphQlBuilder, services);
            ConfigureMagicLinkRateLimiter(services, jwtOptions);
            ConfigurePublicRegistrationRateLimiter(services, jwtOptions);
            ConfigureEmployerRequestRateLimiter(services, jwtOptions);
            ConfigureMicrosoftEntraRateLimiter(services, jwtOptions);

            graphQlBuilder
                .AddSocketSessionInterceptor<AuthenticationSocketSessionInterceptor>();
            GraphQlTypeConfiguration.ConfigureTypes(graphQlBuilder);

            services.AddScoped<IUnitOfWork, global::Services.Repositories.UnitOfWork>();
            services.AddSingleton(jwtOptions);
            services.AddSingleton(passwordHashingOptions);
            services.AddSingleton(magicLinkDeliveryOptions);
            services.AddSingleton(microsoftEntraOptions);
            services.AddSingleton(TimeProvider.System);
            services.AddSingleton<IJwtTokenService, JwtTokenService>();
            services.AddSingleton<IPasswordHasher, BcryptPasswordHasher>();
            services.AddSingleton<IMicrosoftEntraTokenValidator, MicrosoftEntraTokenValidator>();
            services.AddScoped<IMicrosoftEntraAuthService, MicrosoftEntraAuthService>();
            services.AddScoped<IEmployerAuthService, global::Services.Auth.EmployerAuthService>();
            services.AddScoped<IEmployerRequestService, global::Services.EmployerOnboarding.EmployerRequestService>();
            services.AddScoped<IModerationService, global::Services.Moderation.ModerationService>();
            services.AddScoped<ISocialService, SocialService>();
            services.AddScoped<ISocialGraphService, SocialGraphService>();
            services.AddScoped<IAcademicService, AcademicService>();
            services.AddScoped<CareerCatalogService>();
            services.AddScoped<IStudentEnrollmentService, StudentEnrollmentService>();
            services.AddScoped<IUserCareerAssignmentService, UserCareerAssignmentService>();
            services.AddSingleton(new InstitutionalEnrollmentOptions(
                Configuration["InstitutionalEnrollment:Mode"]));
            services.AddScoped<IInstitutionalEnrollmentProvider, SelfDeclaredInstitutionalEnrollmentProvider>();
            services.AddScoped<INotificationService, NotificationService>();
            services.AddScoped<ISiuIntegrationService, MockSiuIntegrationService>();
            services.AddScoped<IJobService, JobService>();
            services.AddScoped<global::Services.Support.ISupportTicketService, global::Services.Support.SupportTicketService>();
            services.AddScoped<IMessagingService, MessagingService>();
            services.AddScoped<IUsersService, UsersService>();
            services.AddScoped<IAccountService, AccountsService>();
            services.AddScoped<IUploadCleanupService, UploadCleanupService>();
            EmployerOnboardingOptions employerOnboardingOptions =
                EmployerOnboardingOptions.FromConfiguration(Configuration);
            services.AddSingleton(employerOnboardingOptions);
            services.AddScoped<EmployerOnboardingDeliveryProcessor>();
            ConfigureEmailSender(services);
            ConfigureFileStorage(services);
            services.AddSingleton<ILinkPreviewService, LinkPreviewService>();
            services.AddHostedService<UploadCleanupHostedService>();
            services.AddHostedService<EmployerOnboardingHostedService>();

            services.AddAuthentication(options =>
            {
                options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddScheme<AuthenticationSchemeOptions, SkipWebSocketAuthenticationHandler>(
                SkipWebSocketAuthenticationHandler.SchemeName,
                _ => { })
            .AddJwtBearer(options =>
            {
                options.ForwardDefaultSelector = context =>
                    !context.Items.ContainsKey(AuthenticationSocketSessionInterceptor.WebSocketTokenKey) &&
                    context.WebSockets.IsWebSocketRequest
                        ? SkipWebSocketAuthenticationHandler.SchemeName
                        : null;
                options.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        if (context.HttpContext.Items.TryGetValue(
                                AuthenticationSocketSessionInterceptor.WebSocketTokenKey,
                                out object? token))
                        {
                            context.Token = token?.ToString();
                        }

                        return Task.CompletedTask;
                    }
                };
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.FromMinutes(1),
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = jwtOptions.Issuer,
                    ValidAudience = jwtOptions.Audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.Key))
                };
            });

        }

        // This method gets called by the runtime. Use this method to configure the HTTP request pipeline.
        // Solicitud HTTP -> aplica CORS, RateLimiter, autenticación y autorización -> controladores y GraphQL
        public void Configure(
            IApplicationBuilder app,
            IWebHostEnvironment env,
            ILogger<Startup> logger,
            FileStorageRuntimeInfo fileStorageRuntimeInfo)
        {
            string buildIdentity = ResolveBuildIdentity(Configuration);
            logger.LogInformation("Runtime build identity: {BuildIdentity}", buildIdentity);
            logger.LogInformation(
                "File storage provider selected: {StorageMode}",
                fileStorageRuntimeInfo.Mode);
            app.UseForwardedHeaders();
            app.Use(async (context, next) =>
            {
                context.Response.Headers["X-OneITB-Build"] = buildIdentity;
                await next();
            });

            if (env.IsDevelopment())
            {
                app.UseDeveloperExceptionPage();
            }
            else
            {
                app.UseHsts();
            }

            app.UseMiddleware<CorrelationIdMiddleware>();
            app.UseMiddleware<SecurityHeadersMiddleware>();
            app.UseHttpsRedirection();
            app.UseStaticFiles(new StaticFileOptions
            {
                OnPrepareResponse = ctx =>
                {
                    ctx.Context.Response.Headers.Append("Access-Control-Allow-Origin", "*");
                    ctx.Context.Response.Headers.Append("Cross-Origin-Resource-Policy", "cross-origin");
                }
            });

            var webSocketOptions = new WebSocketOptions();
            string[] allowedOrigins = Configuration
                .GetSection("Cors:AllowedOrigins")
                .Get<string[]>() ?? new[] { "http://localhost:5173", "https://localhost:5173", "http://127.0.0.1:5173", "https://127.0.0.1:5173" };
            foreach (string origin in allowedOrigins)
                webSocketOptions.AllowedOrigins.Add(origin);
            app.UseWebSockets(webSocketOptions);

            app.UseRouting();

            app.UseCors(MyAllowSpecificOrigins);
            app.UseRateLimiter();

            app.UseAuthentication();
            app.UseAuthorization();

            app.UseEndpoints(endpoints =>
            {
                endpoints.MapHealthChecks("/health");
                endpoints.MapHealthChecks(
                    "/health/live",
                    new HealthCheckOptions
                    {
                        Predicate = registration => registration.Tags.Contains("live")
                    });
                endpoints.MapHealthChecks(
                    "/health/ready",
                    new HealthCheckOptions
                    {
                        Predicate = registration => registration.Tags.Contains("ready")
                    });
                endpoints.MapControllers().RequireRateLimiting(FixedWindowRateLimitPolicy);
                endpoints.MapGraphQL().RequireRateLimiting(FixedWindowRateLimitPolicy);
            });
        }

        // Build:Revision o versión del ensamblado -> sanea y limita a 120 caracteres -> X-OneITB-Build
        private static string ResolveBuildIdentity(IConfiguration configuration)
        {
            string? configuredRevision = configuration["Build:Revision"];
            string assemblyRevision = typeof(Startup).Assembly
                .GetCustomAttribute<AssemblyInformationalVersionAttribute>()
                ?.InformationalVersion
                ?? typeof(Startup).Assembly.GetName().Version?.ToString()
                ?? "unknown";
            string candidate = string.IsNullOrWhiteSpace(configuredRevision)
                ? assemblyRevision
                : configuredRevision.Trim();
            string sanitized = Regex.Replace(candidate, @"[^A-Za-z0-9._+-]", "_");
            return sanitized.Length <= 120 ? sanitized : sanitized.Substring(0, 120);
        }

        // Configuración de Redis -> elige Redis si está configurado o memoria -> suscripciones GraphQL
        private void ConfigureSubscriptionProvider(IRequestExecutorBuilder graphQlBuilder, IServiceCollection services)
        {
            string? redisConnectionString = Configuration.GetConnectionString("Redis")
                ?? Configuration["Redis:ConnectionString"];

            if (string.IsNullOrWhiteSpace(redisConnectionString))
            {
                graphQlBuilder.AddInMemorySubscriptions();
                return;
            }

            services.TryAddSingleton<IConnectionMultiplexer>(_ =>
                ConnectionMultiplexer.Connect(redisConnectionString));
            graphQlBuilder.AddRedisSubscriptions(sp => sp.GetRequiredService<IConnectionMultiplexer>());
        }

        // Configuración y entorno -> registra el inspector y el almacenamiento -> IServiceCollection
        private void ConfigureFileStorage(IServiceCollection services)
        {
            services.AddSingleton<IFileContentInspector, FileContentInspector>();
            services.AddOneItbFileStorage(Configuration, Environment);
        }

        // Configuración y entorno -> elige SMTP o directorio de recogida -> IEmailSender
        private void ConfigureEmailSender(IServiceCollection services)
        {
            EmailDeliveryConfiguration delivery =
                EmailDeliveryConfiguration.FromConfiguration(
                    Configuration,
                    Environment);

            if (!delivery.UsesSmtp)
            {
                services.AddSingleton<IEmailSender>(serviceProvider =>
                    new PickupDirectoryEmailService(
                        delivery.PickupDirectory!,
                        serviceProvider.GetRequiredService<
                            Microsoft.Extensions.Logging.ILogger<PickupDirectoryEmailService>>()));
                return;
            }

            services.AddSingleton<IEmailSender>(sp => new SmtpEmailService(
                delivery.Smtp!,
                sp.GetRequiredService<Microsoft.Extensions.Logging.ILogger<SmtpEmailService>>()));
        }

        // Clave JWT -> deriva clave de huella y elige Redis o memoria -> RateLimiter de Magic Link
        private void ConfigureMagicLinkRateLimiter(
            IServiceCollection services,
            JwtTokenOptions jwtOptions)
        {
            MagicLinkRateLimitOptions options =
                MagicLinkRateLimitOptions.FromConfiguration(Configuration);
            byte[] fingerprintKey = SHA256.HashData(
                Encoding.UTF8.GetBytes($"oneitb:magiclink-rate-limit:{jwtOptions.Key}"));

            services.AddSingleton(options);
            services.AddSingleton(new MagicLinkRateLimitFingerprintKey(fingerprintKey));

            string? redisConnectionString = Configuration.GetConnectionString("Redis")
                ?? Configuration["Redis:ConnectionString"];
            if (string.IsNullOrWhiteSpace(redisConnectionString))
            {
                services.AddSingleton<IMagicLinkRateLimiter, InMemoryMagicLinkRateLimiter>();
                return;
            }

            services.TryAddSingleton<IConnectionMultiplexer>(_ =>
                ConnectionMultiplexer.Connect(redisConnectionString));
            services.AddSingleton<IMagicLinkRateLimiter, RedisMagicLinkRateLimiter>();
        }

        // Clave JWT -> deriva clave y elige Redis o memoria -> RateLimiter de alta de empleador
        private void ConfigureEmployerRequestRateLimiter(
            IServiceCollection services,
            JwtTokenOptions jwtOptions)
        {
            EmployerRequestRateLimitOptions options =
                EmployerRequestRateLimitOptions.FromConfiguration(Configuration);
            byte[] fingerprintKey = SHA256.HashData(
                Encoding.UTF8.GetBytes(
                    $"oneitb:employer-request-rate-limit:{jwtOptions.Key}"));

            services.AddSingleton(options);
            services.AddSingleton(
                new EmployerRequestRateLimitFingerprintKey(fingerprintKey));

            string? redisConnectionString = Configuration.GetConnectionString("Redis")
                ?? Configuration["Redis:ConnectionString"];
            if (string.IsNullOrWhiteSpace(redisConnectionString))
            {
                services.AddSingleton<
                    IEmployerRequestRateLimiter,
                    InMemoryEmployerRequestRateLimiter>();
                return;
            }

            services.TryAddSingleton<IConnectionMultiplexer>(_ =>
                ConnectionMultiplexer.Connect(redisConnectionString));
            services.AddSingleton<
                IEmployerRequestRateLimiter,
                RedisEmployerRequestRateLimiter>();
        }

        // Clave JWT -> deriva clave de huella y elige Redis o memoria -> RateLimiter de alta pública
        private void ConfigurePublicRegistrationRateLimiter(
            IServiceCollection services,
            JwtTokenOptions jwtOptions)
        {
            PublicRegistrationRateLimitOptions options =
                PublicRegistrationRateLimitOptions.FromConfiguration(Configuration);
            byte[] fingerprintKey = SHA256.HashData(
                Encoding.UTF8.GetBytes(
                    $"oneitb:public-registration-rate-limit:{jwtOptions.Key}"));

            services.AddSingleton(options);
            services.AddSingleton(
                new PublicRegistrationRateLimitFingerprintKey(fingerprintKey));

            string? redisConnectionString = Configuration.GetConnectionString("Redis")
                ?? Configuration["Redis:ConnectionString"];
            if (string.IsNullOrWhiteSpace(redisConnectionString))
            {
                services.AddSingleton<
                    IPublicRegistrationRateLimiter,
                    InMemoryPublicRegistrationRateLimiter>();
                return;
            }

            services.TryAddSingleton<IConnectionMultiplexer>(_ =>
                ConnectionMultiplexer.Connect(redisConnectionString));
            services.AddSingleton<
                IPublicRegistrationRateLimiter,
                RedisPublicRegistrationRateLimiter>();
        }

        // Clave JWT -> deriva clave de huella y elige Redis o memoria -> RateLimiter de Microsoft Entra
        private void ConfigureMicrosoftEntraRateLimiter(
            IServiceCollection services,
            JwtTokenOptions jwtOptions)
        {
            MicrosoftEntraRateLimitOptions options =
                MicrosoftEntraRateLimitOptions.FromConfiguration(Configuration);
            byte[] fingerprintKey = SHA256.HashData(
                Encoding.UTF8.GetBytes($"oneitb:entra-rate-limit:{jwtOptions.Key}"));

            services.AddSingleton(options);
            services.AddSingleton(new MicrosoftEntraRateLimitFingerprintKey(fingerprintKey));

            string? redisConnectionString = Configuration.GetConnectionString("Redis")
                ?? Configuration["Redis:ConnectionString"];
            if (string.IsNullOrWhiteSpace(redisConnectionString))
            {
                services.AddSingleton<
                    IMicrosoftEntraRateLimiter,
                    InMemoryMicrosoftEntraRateLimiter>();
                return;
            }

            services.TryAddSingleton<IConnectionMultiplexer>(_ =>
                ConnectionMultiplexer.Connect(redisConnectionString));
            services.AddSingleton<
                IMicrosoftEntraRateLimiter,
                RedisMicrosoftEntraRateLimiter>();
        }

        // ReverseProxy -> valida IP y CIDR y limita el reenvío a un salto -> ForwardedHeadersOptions
        private void ConfigureForwardedHeaders(IServiceCollection services)
        {
            services.Configure<ForwardedHeadersOptions>(options =>
            {
                options.ForwardedHeaders =
                    ForwardedHeaders.XForwardedFor |
                    ForwardedHeaders.XForwardedProto;
                options.ForwardLimit = 1;

                foreach (string proxy in Configuration
                             .GetSection("ReverseProxy:KnownProxies")
                             .Get<string[]>() ?? Array.Empty<string>())
                {
                    if (!IPAddress.TryParse(proxy, out IPAddress? address))
                    {
                        throw new InvalidOperationException(
                            $"ReverseProxy:KnownProxies contains an invalid IP address: {proxy}");
                    }

                    options.KnownProxies.Add(address);
                }

                foreach (string network in Configuration
                             .GetSection("ReverseProxy:KnownNetworks")
                             .Get<string[]>() ?? Array.Empty<string>())
                {
                    string[] parts = network.Split('/', 2, StringSplitOptions.TrimEntries);
                    if (parts.Length != 2 ||
                        !IPAddress.TryParse(parts[0], out IPAddress? prefix) ||
                        !int.TryParse(parts[1], out int prefixLength))
                    {
                        throw new InvalidOperationException(
                            $"ReverseProxy:KnownNetworks contains an invalid CIDR: {network}");
                    }

                    int maxPrefixLength = prefix.AddressFamily ==
                        System.Net.Sockets.AddressFamily.InterNetwork
                            ? 32
                            : 128;
                    if (prefixLength < 0 || prefixLength > maxPrefixLength)
                    {
                        throw new InvalidOperationException(
                            $"ReverseProxy:KnownNetworks contains an invalid prefix length: {network}");
                    }

                    options.KnownNetworks.Add(
                        new Microsoft.AspNetCore.HttpOverrides.IPNetwork(
                            prefix,
                            prefixLength));
                }
            });
        }
    }
}
