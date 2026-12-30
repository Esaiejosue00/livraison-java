package com.livraison.exception;

/** Identifiant ou mot de passe incorrect. On ne précise pas lequel, pour ne pas aider un intrus. */
public class InvalidCredentialsException extends DeliveryException {

    public InvalidCredentialsException() {
        super("Identifiant ou mot de passe incorrect.");
    }
}
