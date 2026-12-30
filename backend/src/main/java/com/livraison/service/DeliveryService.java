package com.livraison.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.livraison.exception.DeliveryException;
import com.livraison.exception.ForbiddenActionException;
import com.livraison.exception.InvalidParcelException;
import com.livraison.exception.NotFoundException;
import com.livraison.model.Admin;
import com.livraison.model.City;
import com.livraison.model.Courier;
import com.livraison.model.Customer;
import com.livraison.model.DeliveryStatus;
import com.livraison.model.FragileParcel;
import com.livraison.model.Parcel;
import com.livraison.model.RefrigeratedParcel;
import com.livraison.model.StandardParcel;
import com.livraison.model.User;
import com.livraison.repository.CourierRepository;
import com.livraison.repository.ParcelRepository;
import com.livraison.repository.UserRepository;

/** Les actions sur les colis : vérifie le rôle, retrouve les objets, puis laisse le modèle appliquer ses règles. */
@Service
public class DeliveryService {

    private final ParcelRepository parcels;
    private final CourierRepository couriers;
    private final UserRepository users;
    private int lastNumber; // le dernier numéro donné : un numéro supprimé ne sert pas deux fois

    public DeliveryService(ParcelRepository parcels, CourierRepository couriers, UserRepository users) {
        this.parcels = parcels;
        this.couriers = couriers;
        this.users = users;
    }

    /** Polymorphisme : canView() répond différemment pour un client, un livreur ou un administrateur. */
    public List<Parcel> getParcels(User user) {
        List<Parcel> visible = new ArrayList<>();
        for (Parcel parcel : parcels.findAll()) {
            if (user.canView(parcel)) {
                visible.add(parcel);
            }
        }
        return visible;
    }

    public List<Courier> getCouriers(User user) throws ForbiddenActionException {
        requireAdmin(user);
        return couriers.findAll();
    }

    /** Le seul endroit qui choisit la classe à créer. Partout ailleurs, on manipule un Parcel. */
    public Parcel buildParcel(String id, Customer customer, String type, String recipientName, City city,
            double weight, int declaredValue) throws InvalidParcelException {
        return switch (type) {
            case "Standard" -> new StandardParcel(id, customer, recipientName, city, weight);
            case "Fragile" -> new FragileParcel(id, customer, recipientName, city, weight, declaredValue);
            case "Réfrigéré" -> new RefrigeratedParcel(id, customer, recipientName, city, weight);
            default -> throw new InvalidParcelException("Type de colis inconnu : " + type + ".");
        };
    }

    /**
     * Un client envoie pour lui-même ; l'administrateur choisit le client avec customerId.
     * synchronized : deux envois en même temps n'ont pas le même identifiant.
     */
    public synchronized Parcel sendParcel(User user, String customerId, String type, String recipientName, City city, double weight,
            int declaredValue) throws DeliveryException {
        requireNotCourier(user);
        User sender = user instanceof Admin ? users.findById(customerId).orElse(null) : user;
        if (!(sender instanceof Customer customer)) {
            throw new NotFoundException("Choisissez le client qui envoie le colis.");
        }
        int number = lastNumber;
        for (Parcel parcel : parcels.findAll()) {
            number = Math.max(number, Integer.parseInt(parcel.getId().substring(1)));
        }
        number++;
        String id = String.format("P%03d", number);
        Parcel parcel = parcels.save(buildParcel(id, customer, type, recipientName, city, weight, declaredValue));
        lastNumber = number;
        return parcel;
    }

    public Parcel updateParcel(User user, String parcelId, String recipientName, City city, double weight,
            int declaredValue) throws DeliveryException {
        requireNotCourier(user);
        Parcel parcel = findParcel(user, parcelId);
        parcel.update(recipientName, city, weight, declaredValue);
        return parcels.save(parcel);
    }

    public void deleteParcel(User user, String parcelId) throws DeliveryException {
        requireNotCourier(user);
        Parcel parcel = findParcel(user, parcelId);
        parcel.checkCanDelete();
        parcels.delete(parcel);
    }

    /** throws DeliveryException : la classe mère annonce d'un coup toutes les erreurs possibles. */
    public Parcel assign(User user, String parcelId, String courierId) throws DeliveryException {
        requireAdmin(user);
        Parcel parcel = findParcel(user, parcelId);
        Courier courier = couriers.findById(courierId).orElse(null);
        if (courier == null) {
            throw new NotFoundException("Aucun livreur avec l'identifiant " + courierId + ".");
        }
        parcel.assignTo(courier, countActiveParcels(courier));
        return parcels.save(parcel);
    }

    public Parcel startDelivery(User user, String parcelId) throws DeliveryException {
        requireCourier(user);
        Parcel parcel = findParcel(user, parcelId);
        parcel.startDelivery();
        return parcels.save(parcel);
    }

    public Parcel markDelivered(User user, String parcelId) throws DeliveryException {
        requireCourier(user);
        Parcel parcel = findParcel(user, parcelId);
        parcel.markDelivered();
        return parcels.save(parcel);
    }

    public Parcel markReturned(User user, String parcelId) throws DeliveryException {
        requireCourier(user);
        Parcel parcel = findParcel(user, parcelId);
        parcel.markReturned();
        return parcels.save(parcel);
    }

    /** Un colis que l'utilisateur n'a pas le droit de voir est traité comme un colis inconnu. */
    private Parcel findParcel(User user, String parcelId) throws NotFoundException {
        Parcel parcel = parcels.findById(parcelId).orElse(null);
        if (parcel == null || !user.canView(parcel)) {
            throw new NotFoundException("Aucun colis avec l'identifiant " + parcelId + ".");
        }
        return parcel;
    }

    /** Les colis que le livreur n'a pas encore remis. */
    private int countActiveParcels(Courier courier) {
        int count = 0;
        for (Parcel parcel : getParcels(courier)) {
            if (parcel.getStatus() == DeliveryStatus.ASSIGNED || parcel.getStatus() == DeliveryStatus.IN_TRANSIT) {
                count++;
            }
        }
        return count;
    }

    private void requireAdmin(User user) throws ForbiddenActionException {
        if (!(user instanceof Admin)) {
            throw new ForbiddenActionException("Cette action est réservée à l'administrateur.");
        }
    }

    private void requireNotCourier(User user) throws ForbiddenActionException {
        if (user instanceof Courier) {
            throw new ForbiddenActionException("Un livreur ne peut pas créer, modifier ou supprimer un colis.");
        }
    }

    private void requireCourier(User user) throws ForbiddenActionException {
        if (!(user instanceof Courier)) {
            throw new ForbiddenActionException("Cette action est réservée au livreur.");
        }
    }
}
