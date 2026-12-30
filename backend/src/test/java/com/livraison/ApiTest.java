package com.livraison;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.RequestBuilder;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

/** Essaie l'API comme le ferait le site, avec les comptes de départ. */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_EACH_TEST_METHOD) // une base neuve à chaque test
class ApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void parcelGoesFromCustomerToRecipient() throws Exception {
        MockHttpSession customer = login("C004");
        MockHttpSession admin = login("A001");
        MockHttpSession karim = login("L002");

        send(customer, "5").andExpect(status().isOk()).andExpect(jsonPath("$.id").value("P001"))
                .andExpect(jsonPath("$.fee").value(79));
        mockMvc.perform(get("/api/parcels").session(karim)).andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(post("/api/parcels/P001/assign").param("courierId", "L002").session(admin))
                .andExpect(jsonPath("$.status").value("ASSIGNED"));
        mockMvc.perform(post("/api/parcels/P001/start").session(karim)).andExpect(status().isOk());
        mockMvc.perform(post("/api/parcels/P001/deliver").session(karim)).andExpect(status().isOk());

        // Relit la base : l'état et les quatre étapes sont bien enregistrés
        mockMvc.perform(get("/api/parcels").session(customer))
                .andExpect(jsonPath("$[0].status").value("DELIVERED"))
                .andExpect(jsonPath("$[0].type").value("Fragile"))
                .andExpect(jsonPath("$[0].events.length()").value(4));
        refused(post("/api/parcels/P001/return").session(karim), "InvalidStatusException");
    }

    @Test
    void heavyParcelIsRefusedForTheBike() throws Exception {
        MockHttpSession admin = login("A001");
        send(login("C004"), "40");
        refused(post("/api/parcels/P001/assign").param("courierId", "L002").session(admin),
                "ParcelTooHeavyException");
        refused(post("/api/parcels/P001/assign").param("courierId", "C004").session(admin), "NotFoundException");
        mockMvc.perform(get("/api/parcels").session(admin)).andExpect(jsonPath("$[0].status").value("REGISTERED"));
    }

    @Test
    void eachRoleHasItsOwnActions() throws Exception {
        MockHttpSession customer = login("C004");
        mockMvc.perform(get("/api/parcels")).andExpect(status().isUnauthorized());
        refused(get("/api/couriers").session(customer), "ForbiddenActionException");
        send(customer, "5");
        refused(post("/api/parcels/P001/start").session(customer), "ForbiddenActionException");
        refused(post("/api/parcels/P001/start").session(login("L003")), "NotFoundException");
        send(login("A001"), "5").andExpect(jsonPath("$.exception").value("NotFoundException"));
        send(login("L002"), "5").andExpect(jsonPath("$.exception").value("ForbiddenActionException"));
    }

    @Test
    void accountsAndPasswords() throws Exception {
        refused(post("/api/auth/login").param("id", "C004").param("password", "faux"), "InvalidCredentialsException");
        refused(post("/api/auth/login").param("id", "Z999").param("password", "1234"), "InvalidCredentialsException");
        refused(post("/api/auth/register").param("name", "Omar").param("password", "12"), "InvalidAccountException");

        String body = mockMvc.perform(post("/api/auth/register").param("name", "Omar").param("password", "secret99"))
                .andExpect(jsonPath("$.id").value("C005")).andReturn().getResponse().getContentAsString();
        assertFalse(body.contains("secret99")); // le mot de passe n'est jamais envoyé
    }

    @Test
    void adminManagesAccounts() throws Exception {
        MockHttpSession admin = login("A001");
        refused(get("/api/users").session(login("C004")), "ForbiddenActionException");
        refused(delete("/api/users/L002").session(login("C004")), "ForbiddenActionException");

        mockMvc.perform(post("/api/users").param("role", "Livreur").param("name", "Samir").param("password", "1234")
                .param("vehicle", "SCOOTER").session(admin)).andExpect(jsonPath("$.id").value("L005"));
        refused(post("/api/users").param("role", "Livreur").param("name", "Sans").param("password", "1234")
                .session(admin), "InvalidAccountException");

        // Sans mot de passe, l'ancien est gardé : Samir se connecte toujours avec 1234
        mockMvc.perform(put("/api/users/L005").param("name", "Samira").param("vehicle", "VAN").session(admin))
                .andExpect(jsonPath("$.name").value("Samira")).andExpect(jsonPath("$.vehicle").value("VAN"));
        login("L005");
        mockMvc.perform(put("/api/users/L005").param("name", "Samira").param("vehicle", "VAN")
                .param("password", "nouveau").session(admin)).andExpect(status().isOk());
        refused(post("/api/auth/login").param("id", "L005").param("password", "1234"), "InvalidCredentialsException");

        mockMvc.perform(delete("/api/users/L005").session(admin)).andExpect(status().isOk());
        refused(delete("/api/users/L005").session(admin), "NotFoundException");
        refused(delete("/api/users/A001").session(admin), "ForbiddenActionException");

        // Le numéro 5 a déjà servi : le compte suivant reçoit le 6
        mockMvc.perform(post("/api/users").param("role", "Client").param("name", "Omar").param("password", "1234")
                .session(admin)).andExpect(jsonPath("$.id").value("C006"));
    }

    @Test
    void usersWithParcelsAreProtected() throws Exception {
        MockHttpSession admin = login("A001");
        send(login("C004"), "40");
        refused(delete("/api/users/C004").session(admin), "ForbiddenActionException");

        mockMvc.perform(post("/api/parcels/P001/assign").param("courierId", "L003").session(admin))
                .andExpect(status().isOk());
        refused(put("/api/users/L003").param("name", "Hind").param("vehicle", "BIKE").session(admin),
                "ForbiddenActionException");
        refused(delete("/api/users/L003").session(admin), "ForbiddenActionException");
    }

    @Test
    void parcelsCanBeChangedUntilTheyAreAssigned() throws Exception {
        MockHttpSession customer = login("C004");
        MockHttpSession admin = login("A001");
        send(customer, "5");

        // Fragile, 5 kg vers Rabat : assurance de 2 % sur 2000 DH au lieu de 1000
        mockMvc.perform(edit("RABAT", "5", "2000").session(customer)).andExpect(jsonPath("$.fee").value(99))
                .andExpect(jsonPath("$.recipientName").value("Sara"));
        refused(edit("RABAT", "0", "2000").session(customer), "InvalidParcelException");
        refused(edit("RABAT", "5", "0").session(customer), "InvalidParcelException");
        refused(edit("RABAT", "5", "2000").session(login("L002")), "ForbiddenActionException");

        mockMvc.perform(post("/api/parcels/P001/assign").param("courierId", "L002").session(admin));
        refused(edit("FES", "5", "2000").session(customer), "InvalidStatusException");
        refused(delete("/api/parcels/P001").session(admin), "InvalidStatusException");

        // L'administrateur crée un colis pour un client, qui le supprime
        mockMvc.perform(post("/api/parcels").param("customerId", "C004").param("type", "Standard")
                .param("recipientName", "Ali").param("city", "FES").param("weight", "3").session(admin))
                .andExpect(jsonPath("$.id").value("P002")).andExpect(jsonPath("$.customer.id").value("C004"));
        mockMvc.perform(delete("/api/parcels/P002").session(customer)).andExpect(status().isOk());
        mockMvc.perform(get("/api/parcels").session(admin)).andExpect(jsonPath("$.length()").value(1));
    }

    private MockHttpServletRequestBuilder edit(String city, String weight, String declaredValue) {
        return put("/api/parcels/P001").param("recipientName", "Sara").param("city", city).param("weight", weight)
                .param("declaredValue", declaredValue);
    }

    private MockHttpSession login(String id) throws Exception {
        MockHttpSession session = new MockHttpSession();
        mockMvc.perform(post("/api/auth/login").param("id", id).param("password", "1234").session(session))
                .andExpect(status().isOk());
        return session;
    }

    private ResultActions send(MockHttpSession session, String weight) throws Exception {
        return mockMvc.perform(post("/api/parcels").param("type", "Fragile").param("recipientName", "Ali")
                .param("city", "RABAT").param("weight", weight).param("declaredValue", "1000").session(session));
    }

    private void refused(RequestBuilder request, String exception)
            throws Exception {
        mockMvc.perform(request).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.exception").value(exception));
    }
}
