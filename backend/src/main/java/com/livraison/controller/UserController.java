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
import com.livraison.exception.NotLoggedInException;
import com.livraison.model.User;
import com.livraison.model.VehicleType;
import com.livraison.service.AuthService;

import jakarta.servlet.http.HttpSession;

/** La gestion des comptes par l'administrateur : voir, créer, modifier, supprimer. */
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final AuthService authService;

    public UserController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping
    public List<User> getUsers(HttpSession session) throws DeliveryException {
        return authService.getUsers(currentUser(session));
    }

    @PostMapping
    public User createUser(@RequestParam String role, @RequestParam String name, @RequestParam String password,
            @RequestParam(required = false) VehicleType vehicle, HttpSession session) throws DeliveryException {
        return authService.createUser(currentUser(session), role, name, password, vehicle);
    }

    @PutMapping("/{id}")
    public User updateUser(@PathVariable String id, @RequestParam String name,
            @RequestParam(defaultValue = "") String password, @RequestParam(required = false) VehicleType vehicle,
            HttpSession session) throws DeliveryException {
        return authService.updateUser(currentUser(session), id, name, password, vehicle);
    }

    @DeleteMapping("/{id}")
    public void deleteUser(@PathVariable String id, HttpSession session) throws DeliveryException {
        authService.deleteUser(currentUser(session), id);
    }

    private User currentUser(HttpSession session) throws NotLoggedInException {
        return authService.getUser((String) session.getAttribute("userId"));
    }
}
