using System;

namespace SelfRep.Exceptions
{
    public class EmailDoesntExistException : Exception
    {
        public EmailDoesntExistException() : base() { }
        public EmailDoesntExistException(string message) : base(message) { }
    }
}

