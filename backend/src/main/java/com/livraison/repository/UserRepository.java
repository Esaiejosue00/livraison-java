package com.livraison.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.livraison.model.User;

/**
 * L'accès aux utilisateurs. On écrit seulement l'interface : Spring crée la classe,
 * et devine la requête SQL à partir du nom de la méthode.
 */
public interface UserRepository extends JpaRepository<User, Long> {

    /** Optional : une boîte qui peut être vide, au lieu de renvoyer null. */
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
