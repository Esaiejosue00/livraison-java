package com.livraison.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.livraison.exception.CourierUnavailableException;
import com.livraison.exception.InvalidAccountException;
import com.livraison.exception.InvalidParcelException;
import com.livraison.exception.InvalidStatusException;
import com.livraison.exception.ParcelTooHeavyException;

class ParcelTest {

    private Customer customer;
    private Courier biker;

    @BeforeEach
    void setUp() throws Exception {
        customer = new Customer("X001", "Lina", "1234");
        biker = new Courier("X001", "Karim", "1234", VehicleType.BIKE);
    }

    @Test
    void eachTypeHasItsOwnFee() throws Exception {
        // Base : 20 + 2 x 5 + 90 / 10 = 39 DH
        assertEquals(39, new StandardParcel("P001", customer, "Ali", City.RABAT, 5).calculateFee());
        // 39 x 1,5 = 59, plus 2 % de 1000 = 20
        assertEquals(79, new FragileParcel("P001", customer, "Ali", City.RABAT, 5, 1000).calculateFee());
        // 39 + 30 + 5
        assertEquals(74, new RefrigeratedParcel("P001", customer, "Ali", City.RABAT, 5).calculateFee());
    }

    @Test
    void invalidParcelsAreRefused() {
        assertThrows(InvalidParcelException.class, () -> new StandardParcel("P001", customer, " ", City.RABAT, 5));
        assertThrows(InvalidParcelException.class, () -> new StandardParcel("P001", customer, "Ali", null, 5));
        assertThrows(InvalidParcelException.class, () -> new StandardParcel("P001", customer, "Ali", City.RABAT, 0));
        assertThrows(InvalidParcelException.class, () -> new StandardParcel("P001", customer, "Ali", City.RABAT, 501));
        assertThrows(InvalidParcelException.class, () -> new FragileParcel("P001", customer, "Ali", City.RABAT, 5, 0));
        assertThrows(InvalidParcelException.class, () -> new RefrigeratedParcel("P001", customer, "Ali", City.AGADIR, 5));
    }

    @Test
    void fullJourneyKeepsEveryStep() throws Exception {
        Parcel parcel = new StandardParcel("P001", customer, "Ali", City.RABAT, 5);
        parcel.assignTo(biker, 0);
        parcel.startDelivery();
        parcel.markDelivered();
        assertEquals(DeliveryStatus.DELIVERED, parcel.getStatus());
        assertEquals(4, parcel.getEvents().size());
        assertThrows(InvalidStatusException.class, parcel::markReturned);
    }

    @Test
    void refusedCourierChangesNothing() throws Exception {
        Parcel heavy = new StandardParcel("P001", customer, "Ali", City.RABAT, 40);
        assertThrows(ParcelTooHeavyException.class, () -> heavy.assignTo(biker, 0));
        assertNull(heavy.getCourier());
        assertEquals(DeliveryStatus.REGISTERED, heavy.getStatus());

        Parcel light = new StandardParcel("P001", customer, "Ali", City.RABAT, 10); // 10 kg, la limite, est accepté
        assertThrows(CourierUnavailableException.class, () -> light.assignTo(biker, 3));
        light.assignTo(biker, 2);
        assertEquals(biker, light.getCourier());
    }

    @Test
    void eachRoleSeesItsOwnParcels() throws Exception {
        Parcel parcel = new StandardParcel("P001", customer, "Ali", City.RABAT, 5);
        assertTrue(customer.canView(parcel));
        assertFalse(new Customer("X001", "Autre", "1234").canView(parcel));
        assertFalse(biker.canView(parcel));
        parcel.assignTo(biker, 0);
        assertTrue(biker.canView(parcel));
        assertTrue(new Admin("X001", "Nadia", "1234").canView(parcel));
    }

    @Test
    void invalidAccountsAreRefused() {
        assertThrows(InvalidAccountException.class, () -> new Customer("X001", "", "1234"));
        assertThrows(InvalidAccountException.class, () -> new Customer("X001", "Lina", "123"));
        assertThrows(InvalidAccountException.class, () -> new Courier("X001", "Karim", "1234", null));
    }
}
