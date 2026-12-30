package com.livraison.exception;

/**
 * Mère de toutes les erreurs du projet.
 * Elle hérite de Exception : Java oblige à l'attraper (try/catch) ou à l'annoncer (throws).
 * Elle est abstraite : on lance toujours une erreur précise.
 */
public abstract class DeliveryException extends Exception {

    protected DeliveryException(String message) {
        super(message);
    }
}
