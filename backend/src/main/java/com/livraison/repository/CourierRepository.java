package com.livraison.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.livraison.model.Courier;

/** L'accès aux livreurs seulement : findAll() ne renvoie ni les clients, ni les administrateurs. */
public interface CourierRepository extends JpaRepository<Courier, String> {
}
