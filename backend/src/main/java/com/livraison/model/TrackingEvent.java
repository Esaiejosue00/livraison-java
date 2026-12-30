package com.livraison.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** Une étape du trajet : quel état, et à quel moment. */
@Entity
public class TrackingEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private DeliveryStatus status;

    @Column(nullable = false)
    private LocalDateTime date;

    protected TrackingEvent() {
    }

    public TrackingEvent(DeliveryStatus status) {
        this.status = status;
        this.date = LocalDateTime.now();
    }

    public DeliveryStatus getStatus() {
        return status;
    }

    public LocalDateTime getDate() {
        return date;
    }
}
