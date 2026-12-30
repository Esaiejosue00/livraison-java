package com.livraison.exception;

/** Création de compte refusée (nom vide, mot de passe trop court...). */
public class InvalidAccountException extends DeliveryException {

    public InvalidAccountException(String message) {
        super(message);
    }
}
