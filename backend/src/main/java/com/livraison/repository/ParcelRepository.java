package com.livraison.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.livraison.model.Parcel;

/** L'accès aux colis. */
public interface ParcelRepository extends JpaRepository<Parcel, String> {
}
