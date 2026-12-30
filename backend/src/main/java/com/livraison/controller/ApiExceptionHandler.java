package com.livraison.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.livraison.exception.DeliveryException;
import com.livraison.exception.NotLoggedInException;

/** Un grand catch pour toute l'API : envoie au site le nom de l'exception et son message. */
@RestControllerAdvice
public class ApiExceptionHandler {

    /** Attrape toutes les filles de DeliveryException (polymorphisme). */
    @ExceptionHandler(DeliveryException.class)
    public ResponseEntity<Map<String, String>> handle(DeliveryException e) {
        // 401 : il faut se connecter. 400 : la demande est refusée.
        HttpStatus status = e instanceof NotLoggedInException ? HttpStatus.UNAUTHORIZED : HttpStatus.BAD_REQUEST;
        return ResponseEntity.status(status)
                .body(Map.of("exception", e.getClass().getSimpleName(), "message", e.getMessage()));
    }
}
