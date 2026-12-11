using System;
using System.Text.Json.Serialization;

namespace OneItb.Entities.Models
{
    public class JobOfferCareer
    {
        public Guid JobOfferId { get; set; }
        public int CareerId { get; set; }

        [JsonIgnore]
        public virtual JobOffer JobOffer { get; set; } = default!;
        public virtual Career Career { get; set; } = default!;
    }
}
