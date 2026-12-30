package com.livraison.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.livraison.exception.InvalidAccountException;
import com.livraison.exception.InvalidCredentialsException;
import com.livraison.exception.NotLoggedInException;
import com.livraison.model.User;
import com.livraison.service.AuthService;

import jakarta.servlet.http.HttpSession;

/** La connexion. La session est une petite mémoire du serveur, propre à chaque visiteur. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public User login(@RequestParam String id, @RequestParam String password, HttpSession session)
            throws InvalidCredentialsException {
        User user = authService.login(id, password);
        session.setAttribute("userId", user.getId());
        return user;
    }

    @PostMapping("/register")
    public User register(@RequestParam String name, @RequestParam String password, HttpSession session)
            throws InvalidAccountException {
        User user = authService.register(name, password);
        session.setAttribute("userId", user.getId());
        return user;
    }

    @GetMapping("/me")
    public User me(HttpSession session) throws NotLoggedInException {
        return authService.getUser((String) session.getAttribute("userId"));
    }

    @PostMapping("/logout")
    public void logout(HttpSession session) {
        session.invalidate();
    }
}
