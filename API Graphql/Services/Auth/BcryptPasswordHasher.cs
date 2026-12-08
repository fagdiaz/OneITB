using System;
using OneITB.Core.Services.Interfaces;

namespace Services.Auth
{
    public sealed class BcryptPasswordHasher : IPasswordHasher
    {
        private readonly PasswordHashingOptions _options;

        public BcryptPasswordHasher(PasswordHashingOptions options)
        {
            _options = options ?? throw new ArgumentNullException(nameof(options));
        }

        // Clave no nula ni vacía -> aplica bcrypt con WorkFactor configurado -> hash
        public string Hash(string password)
        {
            if (string.IsNullOrEmpty(password))
                throw new ArgumentException("Password is required.", nameof(password));

            return BCrypt.Net.BCrypt.HashPassword(password, _options.WorkFactor);
        }

        // Clave y hash -> verifica con bcrypt -> false sin clave, con hash en blanco o por SaltParseException
        public bool Verify(string password, string passwordHash)
        {
            if (string.IsNullOrEmpty(password) || string.IsNullOrWhiteSpace(passwordHash))
                return false;

            try
            {
                return BCrypt.Net.BCrypt.Verify(password, passwordHash);
            }
            catch (BCrypt.Net.SaltParseException)
            {
                return false;
            }
        }

        // Hash -> lee el costo del tercer segmento -> true si <4 segmentos, costo no entero o < WorkFactor
        public bool NeedsRehash(string passwordHash)
        {
            if (string.IsNullOrWhiteSpace(passwordHash))
                return true;

            string[] hashSegments = passwordHash.Split('$');
            if (hashSegments.Length < 4 ||
                !int.TryParse(hashSegments[2], out int embeddedWorkFactor))
                return true;

            return embeddedWorkFactor < _options.WorkFactor;
        }
    }
}
