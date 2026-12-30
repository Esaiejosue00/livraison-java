package com.livraison.exception;

/** Le colis ou le livreur demandé n'existe pas. */
public class NotFoundException extends DeliveryException {

    public NotFoundException(String message) {
        super(message);
    }
}
