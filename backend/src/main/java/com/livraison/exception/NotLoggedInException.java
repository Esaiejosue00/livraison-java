package com.livraison.exception;

/** L'action demande d'être connecté. */
public class NotLoggedInException extends DeliveryException {

    public NotLoggedInException() {
        super("Connectez-vous pour continuer.");
    }
}
