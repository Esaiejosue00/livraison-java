package com.livraison.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.livraison.model.City;
import com.livraison.model.Courier;
import com.livraison.model.Customer;
import com.livraison.model.DeliveryStatus;
import com.livraison.model.FragileParcel;
import com.livraison.model.Parcel;
import com.livraison.model.VehicleType;

import jakarta.persistence.EntityManager;

@SpringBootTest
@Transactional // tout est annulé après chaque test
class RepositoryTest {

    @Autowired
    private UserRepository users;
    @Autowired
    private CourierRepository couriers;
    @Autowired
    private ParcelRepository parcels;
    @Autowired
    private EntityManager entityManager;

    @Test
    void parcelComesBackWithItsRealClassAndItsSteps() throws Exception {
        Customer customer = users.save(new Customer("Lina", "repo-lina@test.ma", "x"));
        Courier courier = users.save(new Courier("Karim", "repo-karim@test.ma", "x", VehicleType.BIKE));
        Parcel parcel = new FragileParcel(customer, "Ali", City.RABAT, 5, 1000);
        parcel.assignTo(courier, 0);
        parcels.save(parcel);
        entityManager.flush();
        entityManager.clear(); // oublie les objets : la suite relit vraiment la base

        Parcel found = parcels.findByTrackingNumber(parcel.getTrackingNumber()).orElseThrow();
        assertInstanceOf(FragileParcel.class, found);
        assertEquals(79, found.calculateFee());
        assertEquals(2, found.getEvents().size());

        Courier foundCourier = couriers.findById(courier.getId()).orElseThrow();
        assertTrue(foundCourier.canView(found));
        assertEquals(1, parcels.countByCourierAndStatusIn(foundCourier, List.of(DeliveryStatus.ASSIGNED)));
        assertTrue(couriers.findById(customer.getId()).isEmpty()); // un client n'est pas un livreur
    }
}
