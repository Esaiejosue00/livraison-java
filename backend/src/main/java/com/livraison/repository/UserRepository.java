package com.livraison.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.livraison.model.User;

/**
 * L'accès aux utilisateurs. On écrit seulement l'interface : Spring crée la classe,
 * avec findById(), findAll(), save() et count() déjà prêts.
 */
public interface UserRepository extends JpaRepository<User, String> {
}
