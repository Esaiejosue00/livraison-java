package com.livraison.exception;

/** Email ou mot de passe incorrect. On ne précise pas lequel, pour ne pas aider un intrus. */
public class InvalidCredentialsException extends DeliveryException {

    public InvalidCredentialsException() {
        super("Email ou mot de passe incorrect.");
    }
}
