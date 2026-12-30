package com.livraison.model;

import com.livraison.exception.InvalidParcelException;

import jakarta.persistence.Entity;

/** Un colis normal : seulement le prix de base. */
@Entity
public class StandardParcel extends Parcel {

    protected StandardParcel() {
    }

    public StandardParcel(Customer customer, String recipientName, City city, double weight)
            throws InvalidParcelException {
        super(customer, recipientName, city, weight);
    }

    @Override
    public int calculateFee() {
        return calculateBaseFee();
    }

    @Override
    public String getType() {
        return "Standard";
    }
}
