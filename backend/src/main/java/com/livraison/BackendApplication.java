package com.livraison;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import com.livraison.exception.InvalidAccountException;
import com.livraison.model.Admin;
import com.livraison.model.Courier;
import com.livraison.model.Customer;
import com.livraison.model.VehicleType;
import com.livraison.repository.UserRepository;

@SpringBootApplication
public class BackendApplication implements CommandLineRunner {

    private final UserRepository users;

    public BackendApplication(UserRepository users) {
        this.users = users;
    }

    public static void main(String[] args) {
        SpringApplication.run(BackendApplication.class, args);
    }

    /** Au premier démarrage, crée les comptes de départ. */
    @Override
    public void run(String... args) throws InvalidAccountException {
        if (users.count() == 0) {
            users.save(new Admin("A001", "Nadia", "1234"));
            users.save(new Courier("L002", "Karim", "1234", VehicleType.BIKE));
            users.save(new Courier("L003", "Hind", "1234", VehicleType.VAN));
            users.save(new Customer("C004", "Lina", "1234"));
        }
    }
}
