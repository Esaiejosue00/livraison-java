package com.livraison;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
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
        send(login("A001"), "5").andExpect(jsonPath("$.exception").value("ForbiddenActionException"));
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
