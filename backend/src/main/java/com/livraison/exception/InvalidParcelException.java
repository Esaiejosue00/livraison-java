package com.livraison.exception;

/** Le colis ne respecte pas les règles (poids négatif, trajet trop long...). */
public class InvalidParcelException extends DeliveryException {

    public InvalidParcelException(String message) {
        super(message);
    }
}
