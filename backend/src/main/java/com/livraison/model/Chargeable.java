package com.livraison.model;

/** Contrat : tout ce qui a un prix sait le calculer. */
public interface Chargeable {

    /** Le prix en dirhams. */
    int calculateFee();
}
