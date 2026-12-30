package com.livraison.model;

import com.livraison.exception.InvalidAccountException;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;

/**
 * Ce que tous les utilisateurs ont en commun.
 * Classe abstraite : on crée toujours un client, un livreur ou un administrateur.
 * SINGLE_TABLE : une seule table pour toute la famille, une colonne retient la vraie classe.
 */
@Entity
@Table(name = "users") // « user » est un mot réservé en SQL
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
public abstract class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    /** Le mot de passe chiffré, jamais le vrai. */
    @Column(nullable = false)
    private String passwordHash;

    /** Demandé par JPA pour recréer l'objet depuis la base. */
    protected User() {
    }

    protected User(String name, String email, String passwordHash) throws InvalidAccountException {
        if (name == null || name.isBlank() || name.length() > 100) {
            throw new InvalidAccountException("Le nom est obligatoire (100 caractères au maximum).");
        }
        if (email == null || !email.contains("@") || email.length() > 100) {
            throw new InvalidAccountException("L'adresse email n'est pas valide.");
        }
        this.name = name.trim();
        this.email = email.trim().toLowerCase();
        this.passwordHash = passwordHash;
    }

    /** Le nom du rôle, à afficher. */
    public abstract String getRole();

    /** Chaque rôle a sa propre règle pour savoir quels colis il peut voir. */
    public abstract boolean canView(Parcel parcel);

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }
}
