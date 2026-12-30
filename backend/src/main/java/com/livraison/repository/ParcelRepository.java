package com.livraison.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.livraison.model.Courier;
import com.livraison.model.DeliveryStatus;
import com.livraison.model.Parcel;

/** L'accès aux colis. */
public interface ParcelRepository extends JpaRepository<Parcel, Long> {

    Optional<Parcel> findByTrackingNumber(String trackingNumber);

    /** Tous les colis, le plus récent d'abord. */
    List<Parcel> findAllByOrderByIdDesc();

    /** Combien de colis ce livreur a-t-il dans l'un de ces états ? */
    long countByCourierAndStatusIn(Courier courier, List<DeliveryStatus> statuses);
}
