package com.livraison.model;

/** Contrat : ce qui peut être assuré. Seuls certains colis le respectent. */
public interface Insurable {

    /** La valeur annoncée par le client, en dirhams. */
    int getDeclaredValue();

    /** Le prix de l'assurance, en dirhams. */
    int calculateInsurance();
}
