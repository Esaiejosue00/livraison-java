package com.livraison.model;

import com.livraison.exception.InvalidAccountException;

import jakarta.persistence.Entity;

/** Un client : il envoie des colis. */
@Entity
public class Customer extends User {

    protected Customer() {
    }

    public Customer(String name, String email, String passwordHash) throws InvalidAccountException {
        super(name, email, passwordHash);
    }

    @Override
    public String getRole() {
        return "Client";
    }

    /** Un client ne voit que ses propres colis. */
    @Override
    public boolean canView(Parcel parcel) {
        return parcel.getCustomer() == this;
    }
}
