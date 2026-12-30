package com.livraison.exception;

/** Le colis est trop lourd pour le véhicule du livreur. */
public class ParcelTooHeavyException extends DeliveryException {

    public ParcelTooHeavyException(double weight, double maxWeight) {
        super("Colis trop lourd : " + weight + " kg, alors que ce livreur porte au plus " + maxWeight + " kg.");
    }
}
