using System;
using System.Security.Claims;
using System.Threading.Tasks;
using HotChocolate;
using HotChocolate.Authorization;
using HotChocolate.Execution;
using HotChocolate.Resolvers;
using HotChocolate.Subscriptions;
using HotChocolate.Types;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using OneItb.Entities.Models;
using Services.Notifications;
using Services.Jobs;

namespace OneITB.GraphQL.Subscriptions
{
    public static class PrivateMessageTopics
    {
        // userId -> antepone private-message: al GUID en formato N -> topic de mensajes
        public static string ForUser(Guid userId) => $"private-message:{userId:N}";
    }

    public class Subscription
    {
        // NameIdentifier -> exige un GUID para abrir el topic del usuario -> flujo de Message
        public async ValueTask<ISourceStream<Message>> SubscribeToMessageReceived(
            [Service] ITopicEventReceiver receiver,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            string? value = httpContextAccessor.HttpContext?.User
                .FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(value, out Guid userId))
                throw new GraphQLException("No se pudo identificar al usuario autenticado.");

            return await receiver.SubscribeAsync<Message>(PrivateMessageTopics.ForUser(userId));
        }

        [Authorize]
        [Subscribe(With = nameof(SubscribeToMessageReceived))]
        public Message MessageReceived([EventMessage] Message message) => message;

        // NameIdentifier -> exige un GUID para abrir el topic del usuario -> flujo de Notification
        public async ValueTask<ISourceStream<Notification>> SubscribeToNotificationReceived(
            [Service] ITopicEventReceiver receiver,
            [Service] IHttpContextAccessor httpContextAccessor)
        {
            string? value = httpContextAccessor.HttpContext?.User
                .FindFirstValue(ClaimTypes.NameIdentifier);
            if (!Guid.TryParse(value, out Guid userId))
                throw new GraphQLException("No se pudo identificar al usuario autenticado.");

            return await receiver.SubscribeAsync<Notification>(NotificationTopics.ForUser(userId));
        }

        [Authorize]
        [Subscribe(With = nameof(SubscribeToNotificationReceived))]
        public Notification NotificationReceived([EventMessage] Notification notification) => notification;

        // ITopicEventReceiver -> abre el topic compartido JobOfferTopics.Created -> flujo de JobOffer
        public async ValueTask<ISourceStream<JobOffer>> SubscribeToJobOfferCreated(
            [Service] ITopicEventReceiver receiver)
        {
            return await receiver.SubscribeAsync<JobOffer>(JobOfferTopics.Created);
        }

        // Evento y usuario -> aplica el mismo alcance del listado antes de entregar -> oferta visible
        [Authorize]
        [Subscribe(With = nameof(SubscribeToJobOfferCreated))]
        public async Task<JobOffer?> JobOfferCreated(
            [EventMessage] JobOffer jobOffer, [Service] IJobService jobs, IResolverContext context)
        {
            var (actorId, _) = global::GraphQL.GraphQL.GraphQlTypeConfiguration.ResolveActor(context);
            if (actorId is not Guid userId)
                return null;

            return await jobs.GetJobOffers(true, userId).AnyAsync(offer => offer.Id == jobOffer.Id, context.RequestAborted)
                ? jobOffer
                : null;
        }
    }
}
