package com.livraison.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.livraison.model.DeliveryStatus;
import com.livraison.model.Parcel;

/** L'accès aux colis. Spring écrit la requête SQL d'après le nom de la méthode. */
public interface ParcelRepository extends JpaRepository<Parcel, String> {

    boolean existsByCustomerId(String customerId);

    boolean existsByCourierId(String courierId);

    boolean existsByCourierIdAndStatusIn(String courierId, List<DeliveryStatus> statuses);
}
