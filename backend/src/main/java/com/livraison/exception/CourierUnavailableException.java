package com.livraison.exception;

/** Le livreur a déjà trop de colis. */
public class CourierUnavailableException extends DeliveryException {

    public CourierUnavailableException(String courierName) {
        super(courierName + " a déjà trop de colis à livrer.");
    }
}
