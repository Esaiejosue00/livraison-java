package com.livraison.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.livraison.exception.DeliveryException;
import com.livraison.exception.InvalidParcelException;
import com.livraison.exception.NotLoggedInException;
import com.livraison.model.City;
import com.livraison.model.Courier;
import com.livraison.model.Parcel;
import com.livraison.model.User;
import com.livraison.service.AuthService;
import com.livraison.service.DeliveryService;

import jakarta.servlet.http.HttpSession;

/** Les routes des colis. Aucun try/catch ici : les exceptions remontent jusqu'à ApiExceptionHandler. */
@RestController
@RequestMapping("/api")
public class ParcelController {

    private final DeliveryService deliveryService;
    private final AuthService authService;

    public ParcelController(DeliveryService deliveryService, AuthService authService) {
        this.deliveryService = deliveryService;
        this.authService = authService;
    }

    @GetMapping("/parcels")
    public List<Parcel> getParcels(HttpSession session) throws DeliveryException {
        return deliveryService.getParcels(currentUser(session));
    }

    @GetMapping("/couriers")
    public List<Courier> getCouriers(HttpSession session) throws DeliveryException {
        return deliveryService.getCouriers(currentUser(session));
    }

    /** Le prix d'un colis, sans l'enregistrer. */
    @GetMapping("/price")
    public int getPrice(@RequestParam String type, @RequestParam City city, @RequestParam double weight,
            @RequestParam(defaultValue = "0") int declaredValue) throws InvalidParcelException {
        return deliveryService.buildParcel(null, null, type, "Estimation", city, weight, declaredValue)
                .calculateFee();
    }

    @PostMapping("/parcels")
    public Parcel sendParcel(@RequestParam(defaultValue = "") String customerId, @RequestParam String type,
            @RequestParam String recipientName, @RequestParam City city, @RequestParam double weight,
            @RequestParam(defaultValue = "0") int declaredValue, HttpSession session) throws DeliveryException {
        return deliveryService.sendParcel(currentUser(session), customerId, type, recipientName, city, weight,
                declaredValue);
    }

    @PutMapping("/parcels/{id}")
    public Parcel updateParcel(@PathVariable String id, @RequestParam String recipientName, @RequestParam City city,
            @RequestParam double weight, @RequestParam(defaultValue = "0") int declaredValue, HttpSession session)
            throws DeliveryException {
        return deliveryService.updateParcel(currentUser(session), id, recipientName, city, weight, declaredValue);
    }

    @DeleteMapping("/parcels/{id}")
    public void deleteParcel(@PathVariable String id, HttpSession session) throws DeliveryException {
        deliveryService.deleteParcel(currentUser(session), id);
    }

    @PostMapping("/parcels/{id}/assign")
    public Parcel assign(@PathVariable String id, @RequestParam String courierId, HttpSession session)
            throws DeliveryException {
        return deliveryService.assign(currentUser(session), id, courierId);
    }

    @PostMapping("/parcels/{id}/start")
    public Parcel startDelivery(@PathVariable String id, HttpSession session) throws DeliveryException {
        return deliveryService.startDelivery(currentUser(session), id);
    }

    @PostMapping("/parcels/{id}/deliver")
    public Parcel markDelivered(@PathVariable String id, HttpSession session) throws DeliveryException {
        return deliveryService.markDelivered(currentUser(session), id);
    }

    @PostMapping("/parcels/{id}/return")
    public Parcel markReturned(@PathVariable String id, HttpSession session) throws DeliveryException {
        return deliveryService.markReturned(currentUser(session), id);
    }

    private User currentUser(HttpSession session) throws NotLoggedInException {
        return authService.getUser((String) session.getAttribute("userId"));
    }
}
