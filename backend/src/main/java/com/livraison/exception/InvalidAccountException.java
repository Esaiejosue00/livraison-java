package com.livraison.exception;

/** Création de compte refusée (email déjà utilisé, mot de passe trop court...). */
public class InvalidAccountException extends DeliveryException {

    public InvalidAccountException(String message) {
        super(message);
    }
}
