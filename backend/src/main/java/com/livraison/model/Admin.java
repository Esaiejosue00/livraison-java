package com.livraison.model;

import com.livraison.exception.InvalidAccountException;

import jakarta.persistence.Entity;

/** Un administrateur : il confie les colis aux livreurs. */
@Entity
public class Admin extends User {

    protected Admin() {
    }

    public Admin(String name, String email, String passwordHash) throws InvalidAccountException {
        super(name, email, passwordHash);
    }

    @Override
    public String getRole() {
        return "Administrateur";
    }

    /** Un administrateur voit tous les colis. */
    @Override
    public boolean canView(Parcel parcel) {
        return true;
    }
}
