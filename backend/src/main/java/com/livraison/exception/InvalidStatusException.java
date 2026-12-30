package com.livraison.exception;

/** Action impossible dans l'état actuel du colis (par exemple : livrer un colis déjà livré). */
public class InvalidStatusException extends DeliveryException {

    public InvalidStatusException(String message) {
        super(message);
    }
}
