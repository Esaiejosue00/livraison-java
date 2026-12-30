package com.livraison.model;

import java.util.ArrayList;
import java.util.List;

import com.livraison.exception.CourierUnavailableException;
import com.livraison.exception.InvalidParcelException;
import com.livraison.exception.InvalidStatusException;
import com.livraison.exception.ParcelTooHeavyException;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;

/**
 * Un colis. Le trajet est le même pour tous et s'écrit ici ;
 * le prix dépend du type : chaque classe fille écrit son calculateFee().
 */
@Entity
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
public abstract class Parcel implements Chargeable {

    public static final double MAX_WEIGHT = 500;

    @Id
    private String id; // par exemple P001

    // Association : le client et le livreur existent sans le colis
    @ManyToOne(optional = false)
    private Customer customer;

    @ManyToOne
    private Courier courier; // null tant que le colis n'est confié à personne

    @Column(nullable = false)
    private String recipientName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private City city;

    private double weight; // en kg

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DeliveryStatus status;

    // Composition : les étapes n'existent pas sans leur colis, elles sont enregistrées et supprimées avec lui
    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "parcel_id")
    @OrderBy("id")
    private List<TrackingEvent> events = new ArrayList<>();

    protected Parcel() {
    }

    protected Parcel(String id, Customer customer, String recipientName, City city, double weight)
            throws InvalidParcelException {
        checkContent(recipientName, city, weight);
        this.id = id;
        this.customer = customer;
        this.recipientName = recipientName.trim();
        this.city = city;
        this.weight = weight;
        changeStatus(DeliveryStatus.REGISTERED);
    }

    /**
     * Modifie le colis, seulement s'il n'est pas encore confié.
     * declaredValue ne sert qu'au colis fragile, qui redéfinit cette méthode.
     */
    public void update(String recipientName, City city, double weight, int declaredValue)
            throws InvalidParcelException, InvalidStatusException {
        requireStatus(DeliveryStatus.REGISTERED);
        checkContent(recipientName, city, weight);
        this.recipientName = recipientName.trim();
        this.city = city;
        this.weight = weight;
    }

    /** Un colis confié ou en route ne peut pas être supprimé : le livreur l'a avec lui. */
    public void checkCanDelete() throws InvalidStatusException {
        if (status == DeliveryStatus.ASSIGNED || status == DeliveryStatus.IN_TRANSIT) {
            throw new InvalidStatusException("Suppression impossible : le colis " + id + " est chez un livreur.");
        }
    }

    private void checkContent(String recipientName, City city, double weight) throws InvalidParcelException {
        if (recipientName == null || recipientName.isBlank() || recipientName.length() > 100) {
            throw new InvalidParcelException("Le nom du destinataire est obligatoire (100 caractères au maximum).");
        }
        if (city == null) {
            throw new InvalidParcelException("La ville d'arrivée est obligatoire.");
        }
        if (weight <= 0 || weight > MAX_WEIGHT) {
            throw new InvalidParcelException("Le poids doit être supérieur à 0 et ne pas dépasser "
                    + MAX_WEIGHT + " kg.");
        }
    }

    /** Le nom du type de colis, à afficher. */
    public abstract String getType();

    /** La part du prix commune à tous : 20 DH, plus 2 DH par kg, plus 1 DH par tranche de 10 km. */
    protected int calculateBaseFee() {
        return (int) Math.round(20 + 2 * weight + city.getDistanceKm() / 10.0);
    }

    // ----- Le trajet du colis -----

    /** Confie le colis à un livreur. Toutes les vérifications passent avant le moindre changement. */
    public void assignTo(Courier newCourier, int activeParcels)
            throws InvalidStatusException, ParcelTooHeavyException, CourierUnavailableException {
        requireStatus(DeliveryStatus.REGISTERED);
        newCourier.checkCanCarry(this, activeParcels);
        this.courier = newCourier;
        changeStatus(DeliveryStatus.ASSIGNED);
    }

    public void startDelivery() throws InvalidStatusException {
        requireStatus(DeliveryStatus.ASSIGNED);
        changeStatus(DeliveryStatus.IN_TRANSIT);
    }

    public void markDelivered() throws InvalidStatusException {
        requireStatus(DeliveryStatus.IN_TRANSIT);
        changeStatus(DeliveryStatus.DELIVERED);
    }

    public void markReturned() throws InvalidStatusException {
        requireStatus(DeliveryStatus.IN_TRANSIT);
        changeStatus(DeliveryStatus.RETURNED);
    }

    private void requireStatus(DeliveryStatus expected) throws InvalidStatusException {
        if (status != expected) {
            throw new InvalidStatusException("Action impossible : le colis est à l'état « " + status.getLabel()
                    + " », il devrait être à l'état « " + expected.getLabel() + " ».");
        }
    }

    private void changeStatus(DeliveryStatus newStatus) {
        this.status = newStatus;
        events.add(new TrackingEvent(newStatus));
    }

    // ----- L'affichage : même nom, paramètres différents (surcharge) -----

    public String getDisplayLabel() {
        return getType() + " | " + id;
    }

    public String getDisplayLabel(boolean includeStatus) {
        return includeStatus ? getDisplayLabel() + " | " + status.getLabel() : getDisplayLabel();
    }

    public String getId() {
        return id;
    }

    /** Pour le site : le prix fait partie des informations envoyées. */
    public int getFee() {
        return calculateFee();
    }

    public Customer getCustomer() {
        return customer;
    }

    public Courier getCourier() {
        return courier;
    }

    public String getRecipientName() {
        return recipientName;
    }

    public City getCity() {
        return city;
    }

    public double getWeight() {
        return weight;
    }

    public DeliveryStatus getStatus() {
        return status;
    }

    /** Une copie : personne ne peut modifier l'historique de l'extérieur (encapsulation). */
    public List<TrackingEvent> getEvents() {
        return List.copyOf(events);
    }
}
