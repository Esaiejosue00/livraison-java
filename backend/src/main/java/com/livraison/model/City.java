package com.livraison.model;

/** Les villes desservies, avec leur distance approximative par la route depuis le dépôt de Casablanca. */
public enum City {
    CASABLANCA("Casablanca", 10),
    RABAT("Rabat", 90),
    MARRAKECH("Marrakech", 240),
    FES("Fès", 300),
    TANGER("Tanger", 340),
    AGADIR("Agadir", 460),
    OUJDA("Oujda", 610);

    private final String label;
    private final int distanceKm;

    City(String label, int distanceKm) {
        this.label = label;
        this.distanceKm = distanceKm;
    }

    public String getLabel() {
        return label;
    }

    public int getDistanceKm() {
        return distanceKm;
    }
}
