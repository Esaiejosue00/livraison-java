package com.livraison.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.livraison.exception.DeliveryException;
import com.livraison.exception.ForbiddenActionException;
import com.livraison.exception.InvalidAccountException;
import com.livraison.exception.InvalidCredentialsException;
import com.livraison.exception.NotFoundException;
import com.livraison.exception.NotLoggedInException;
import com.livraison.model.Admin;
import com.livraison.model.Courier;
import com.livraison.model.Customer;
import com.livraison.model.DeliveryStatus;
import com.livraison.model.User;
import com.livraison.model.VehicleType;
import com.livraison.repository.ParcelRepository;
import com.livraison.repository.UserRepository;

/** Les comptes : inscription, connexion, et gestion par l'administrateur. */
@Service
public class AuthService {

    private final UserRepository users;
    private final ParcelRepository parcels;
    private int lastNumber; // le dernier numéro donné : un numéro supprimé ne sert pas deux fois

    public AuthService(UserRepository users, ParcelRepository parcels) {
        this.users = users;
        this.parcels = parcels;
    }

    public User login(String id, String password) throws InvalidCredentialsException {
        User user = users.findById(id.trim().toUpperCase()).orElse(null);
        if (user == null || !user.checkPassword(password)) {
            throw new InvalidCredentialsException();
        }
        return user;
    }

    /** L'inscription depuis le site : toujours un client. */
    public User register(String name, String password) throws InvalidAccountException {
        return saveNewUser("Client", name, password, null);
    }

    /** Retrouve l'utilisateur dont l'identifiant est gardé dans la session. */
    public User getUser(String id) throws NotLoggedInException {
        User user = id == null ? null : users.findById(id).orElse(null);
        if (user == null) {
            throw new NotLoggedInException();
        }
        return user;
    }

    // ----- Réservé à l'administrateur -----

    public List<User> getUsers(User admin) throws ForbiddenActionException {
        requireAdmin(admin);
        return users.findAll();
    }

    public User createUser(User admin, String role, String name, String password, VehicleType vehicle)
            throws ForbiddenActionException, InvalidAccountException {
        requireAdmin(admin);
        return saveNewUser(role, name, password, vehicle);
    }

    public User updateUser(User admin, String id, String name, String password, VehicleType vehicle)
            throws DeliveryException {
        requireAdmin(admin);
        User user = findUser(id);
        if (user instanceof Courier courier && courier.getVehicle() != vehicle) {
            // Un vélo ne peut pas reprendre les colis d'une camionnette
            if (parcels.existsByCourierIdAndStatusIn(id,
                    List.of(DeliveryStatus.ASSIGNED, DeliveryStatus.IN_TRANSIT))) {
                throw new ForbiddenActionException(user.getName()
                        + " a des colis à livrer : son véhicule ne peut pas changer maintenant.");
            }
            courier.changeVehicle(vehicle);
        }
        user.update(name, password);
        return users.save(user);
    }

    public void deleteUser(User admin, String id) throws DeliveryException {
        requireAdmin(admin);
        User user = findUser(id);
        if (user.getId().equals(admin.getId())) {
            throw new ForbiddenActionException("Vous ne pouvez pas supprimer votre propre compte.");
        }
        if (parcels.existsByCustomerId(id) || parcels.existsByCourierId(id)) {
            throw new ForbiddenActionException(user.getName() + " a encore des colis : supprimez-les d'abord.");
        }
        users.delete(user);
    }

    /** synchronized : deux créations en même temps n'ont pas le même identifiant. */
    private synchronized User saveNewUser(String role, String name, String password, VehicleType vehicle)
            throws InvalidAccountException {
        int number = lastNumber;
        for (User user : users.findAll()) {
            number = Math.max(number, Integer.parseInt(user.getId().substring(1)));
        }
        number++;
        String digits = String.format("%03d", number);
        User user = switch (role) {
            case "Client" -> new Customer("C" + digits, name, password);
            case "Livreur" -> new Courier("L" + digits, name, password, vehicle);
            case "Administrateur" -> new Admin("A" + digits, name, password);
            default -> throw new InvalidAccountException("Rôle inconnu : " + role + ".");
        };
        users.save(user);
        lastNumber = number;
        return user;
    }

    private User findUser(String id) throws NotFoundException {
        User user = users.findById(id).orElse(null);
        if (user == null) {
            throw new NotFoundException("Aucun compte avec l'identifiant " + id + ".");
        }
        return user;
    }

    private void requireAdmin(User user) throws ForbiddenActionException {
        if (!(user instanceof Admin)) {
            throw new ForbiddenActionException("Cette action est réservée à l'administrateur.");
        }
    }
}
