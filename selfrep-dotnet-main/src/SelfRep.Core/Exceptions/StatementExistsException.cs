using System;

namespace SelfRep.Exceptions
{
    public class StatementExistsException : Exception
    {
        public StatementExistsException() : base() { }
        public StatementExistsException(string message) : base(message) { }
    }
}

