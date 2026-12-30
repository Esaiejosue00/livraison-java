package com.livraison.model;

import com.livraison.exception.CourierUnavailableException;
import com.livraison.exception.InvalidAccountException;
import com.livraison.exception.ParcelTooHeavyException;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

/** Un livreur : son véhicule limite le poids et le nombre de colis. */
@Entity
public class Courier extends User {

    @Enumerated(EnumType.STRING) // enregistre « BIKE » dans la base, pas un numéro
    private VehicleType vehicle;

    protected Courier() {
    }

    public Courier(String name, String email, String passwordHash, VehicleType vehicle)
            throws InvalidAccountException {
        super(name, email, passwordHash);
        if (vehicle == null) {
            throw new InvalidAccountException("Le véhicule du livreur est obligatoire.");
        }
        this.vehicle = vehicle;
    }

    /**
     * Vérifie que le livreur peut prendre ce colis.
     * activeParcels : le nombre de colis qu'il a déjà.
     */
    public void checkCanCarry(Parcel parcel, long activeParcels)
            throws ParcelTooHeavyException, CourierUnavailableException {
        if (parcel.getWeight() > vehicle.getMaxWeight()) {
            throw new ParcelTooHeavyException(parcel.getWeight(), vehicle.getMaxWeight());
        }
        if (activeParcels >= vehicle.getMaxParcels()) {
            throw new CourierUnavailableException(getName());
        }
    }

    public VehicleType getVehicle() {
        return vehicle;
    }

    @Override
    public String getRole() {
        return "Livreur";
    }

    /** Un livreur ne voit que les colis qu'on lui a confiés. */
    @Override
    public boolean canView(Parcel parcel) {
        return parcel.getCourier() == this;
    }
}
