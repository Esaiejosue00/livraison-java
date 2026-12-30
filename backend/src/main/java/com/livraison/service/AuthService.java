package com.livraison.service;

import org.springframework.stereotype.Service;

import com.livraison.exception.InvalidAccountException;
import com.livraison.exception.InvalidCredentialsException;
import com.livraison.exception.NotLoggedInException;
import com.livraison.model.Customer;
import com.livraison.model.User;
import com.livraison.repository.UserRepository;

/** Les comptes : inscription et connexion. */
@Service
public class AuthService {

    private final UserRepository users;

    public AuthService(UserRepository users) {
        this.users = users;
    }

    public User login(String id, String password) throws InvalidCredentialsException {
        User user = users.findById(id.trim().toUpperCase()).orElse(null);
        if (user == null || !user.checkPassword(password)) {
            throw new InvalidCredentialsException();
        }
        return user;
    }

    /** Crée un client. synchronized : deux inscriptions en même temps n'ont pas le même identifiant. */
    public synchronized User register(String name, String password) throws InvalidAccountException {
        String id = String.format("C%03d", users.count() + 1);
        return users.save(new Customer(id, name, password));
    }

    /** Retrouve l'utilisateur dont l'identifiant est gardé dans la session. */
    public User getUser(String id) throws NotLoggedInException {
        User user = id == null ? null : users.findById(id).orElse(null);
        if (user == null) {
            throw new NotLoggedInException();
        }
        return user;
    }
}
