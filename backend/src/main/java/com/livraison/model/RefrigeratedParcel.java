package com.livraison.model;

import com.livraison.exception.InvalidParcelException;

import jakarta.persistence.Entity;

/** Un colis réfrigéré : il coûte plus cher et ne peut pas aller trop loin. */
@Entity
public class RefrigeratedParcel extends Parcel {

    public static final int MAX_DISTANCE_KM = 350;

    protected RefrigeratedParcel() {
    }

    public RefrigeratedParcel(Customer customer, String recipientName, City city, double weight)
            throws InvalidParcelException {
        super(customer, recipientName, city, weight);
        if (city.getDistanceKm() > MAX_DISTANCE_KM) {
            throw new InvalidParcelException(city.getLabel() + " est trop loin pour un colis réfrigéré ("
                    + MAX_DISTANCE_KM + " km au maximum).");
        }
    }

    /** Le prix de base, plus 30 DH et 1 DH par kg pour garder le froid. */
    @Override
    public int calculateFee() {
        return calculateBaseFee() + 30 + (int) Math.round(getWeight());
    }

    @Override
    public String getType() {
        return "Réfrigéré";
    }
}
