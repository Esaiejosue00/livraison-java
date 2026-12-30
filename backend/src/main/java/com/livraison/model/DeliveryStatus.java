package com.livraison.model;

/** Les états possibles d'un colis. */
public enum DeliveryStatus {
    REGISTERED("Enregistré"),
    ASSIGNED("Confié à un livreur"),
    IN_TRANSIT("En route"),
    DELIVERED("Livré"),
    RETURNED("Retourné");

    private final String label;

    DeliveryStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
