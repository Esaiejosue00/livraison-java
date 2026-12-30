package com.livraison.model;

import com.livraison.exception.InvalidAccountException;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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
    private String id; // par exemple C001

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String password;

    /** Demandé par JPA pour recréer l'objet depuis la base. */
    protected User() {
    }

    protected User(String id, String name, String password) throws InvalidAccountException {
        checkName(name);
        checkNewPassword(password);
        this.id = id;
        this.name = name.trim();
        this.password = password;
    }

    /** Modifie le compte. Un mot de passe vide veut dire : garder l'ancien. */
    public void update(String newName, String newPassword) throws InvalidAccountException {
        checkName(newName);
        if (!newPassword.isEmpty()) {
            checkNewPassword(newPassword);
            this.password = newPassword;
        }
        this.name = newName.trim();
    }

    private void checkName(String name) throws InvalidAccountException {
        if (name == null || name.isBlank() || name.length() > 100) {
            throw new InvalidAccountException("Le nom est obligatoire (100 caractères au maximum).");
        }
    }

    private void checkNewPassword(String password) throws InvalidAccountException {
        if (password == null || password.length() < 4 || password.length() > 100) {
            throw new InvalidAccountException("Le mot de passe doit avoir entre 4 et 100 caractères.");
        }
    }

    /** Le nom du rôle, à afficher. */
    public abstract String getRole();

    /** Chaque rôle a sa propre règle pour savoir quels colis il peut voir. */
    public abstract boolean canView(Parcel parcel);

    /** Il n'y a pas de getPassword() : le mot de passe ne sort jamais de l'objet (encapsulation). */
    public boolean checkPassword(String typedPassword) {
        return password.equals(typedPassword);
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }
}
