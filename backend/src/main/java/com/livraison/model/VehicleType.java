package com.livraison.model;

/** Le véhicule d'un livreur fixe ce qu'il peut porter. */
public enum VehicleType {
    BIKE("Vélo", 10, 3),
    SCOOTER("Scooter", 25, 5),
    VAN("Camionnette", 500, 20);

    private final String label;
    private final double maxWeight; // poids maximum d'un colis, en kg
    private final int maxParcels; // nombre maximum de colis en même temps

    VehicleType(String label, double maxWeight, int maxParcels) {
        this.label = label;
        this.maxWeight = maxWeight;
        this.maxParcels = maxParcels;
    }

    public String getLabel() {
        return label;
    }

    public double getMaxWeight() {
        return maxWeight;
    }

    public int getMaxParcels() {
        return maxParcels;
    }
}
