package com.livraison.model;

import com.livraison.exception.InvalidParcelException;
import com.livraison.exception.InvalidStatusException;

import jakarta.persistence.Entity;

/** Un colis fragile : c'est un colis (extends), et il peut être assuré (implements). */
@Entity
public class FragileParcel extends Parcel implements Insurable {

    private int declaredValue;

    protected FragileParcel() {
    }

    public FragileParcel(String id, Customer customer, String recipientName, City city, double weight, int declaredValue)
            throws InvalidParcelException {
        super(id, customer, recipientName, city, weight);
        checkDeclaredValue(declaredValue);
        this.declaredValue = declaredValue;
    }

    @Override
    public void update(String recipientName, City city, double weight, int declaredValue)
            throws InvalidParcelException, InvalidStatusException {
        checkDeclaredValue(declaredValue);
        super.update(recipientName, city, weight, declaredValue);
        this.declaredValue = declaredValue;
    }

    private void checkDeclaredValue(int declaredValue) throws InvalidParcelException {
        if (declaredValue <= 0) {
            throw new InvalidParcelException("La valeur d'un colis fragile est obligatoire.");
        }
    }

    /** Le prix de base et la moitié en plus pour l'emballage, puis l'assurance. */
    @Override
    public int calculateFee() {
        return (int) Math.round(calculateBaseFee() * 1.5) + calculateInsurance();
    }

    /** 2 % de la valeur déclarée. */
    @Override
    public int calculateInsurance() {
        return (int) Math.round(declaredValue * 0.02);
    }

    @Override
    public int getDeclaredValue() {
        return declaredValue;
    }

    @Override
    public String getType() {
        return "Fragile";
    }
}
