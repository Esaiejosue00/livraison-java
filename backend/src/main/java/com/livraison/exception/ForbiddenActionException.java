package com.livraison.exception;

/** L'utilisateur est connecté, mais son rôle ne permet pas cette action. */
public class ForbiddenActionException extends DeliveryException {

    public ForbiddenActionException(String message) {
        super(message);
    }
}
