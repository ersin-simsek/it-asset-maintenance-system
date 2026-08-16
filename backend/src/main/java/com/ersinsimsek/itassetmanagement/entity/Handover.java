package com.ersinsimsek.itassetmanagement.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
@Table(name = "handovers")
public class Handover {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Service record is required")
    @OneToOne
    @JoinColumn(
            name = "service_record_id",
            nullable = false,
            unique = true
    )
    private ServiceRecord serviceRecord;

    @NotBlank(message = "Delivered by first name is required")
    @Size(max = 100)
    @Column(name = "delivered_by_first_name", nullable = false, length = 100)
    private String deliveredByFirstName;

    @NotBlank(message = "Delivered by last name is required")
    @Size(max = 100)
    @Column(name = "delivered_by_last_name", nullable = false, length = 100)
    private String deliveredByLastName;

    @NotBlank(message = "Phone number is required")
    @Size(max = 30)
    @Column(name = "phone_number", nullable = false, length = 30)
    private String phoneNumber;

    @NotBlank(message = "Department is required")
    @Size(max = 150)
    @Column(nullable = false, length = 150)
    private String department;

    @Column(name = "delivery_date", nullable = false, updatable = false)
    private LocalDateTime deliveryDate;

    @Size(max = 200)
    @Column(name = "returned_to", length = 200)
    private String returnedTo;

    @Column(name = "return_date")
    private LocalDateTime returnDate;

    @Size(max = 2000)
    @Column(name = "return_notes", length = 2000)
    private String returnNotes;

    @Size(max = 2000)
    @Column(length = 2000)
    private String notes;

    public Handover() {
    }

    @PrePersist
    public void setDeliveryDateBeforeInsert() {
        if (deliveryDate == null) {
            deliveryDate = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public ServiceRecord getServiceRecord() {
        return serviceRecord;
    }

    public void setServiceRecord(ServiceRecord serviceRecord) {
        this.serviceRecord = serviceRecord;
    }

    public String getDeliveredByFirstName() {
        return deliveredByFirstName;
    }

    public void setDeliveredByFirstName(String deliveredByFirstName) {
        this.deliveredByFirstName = deliveredByFirstName;
    }

    public String getDeliveredByLastName() {
        return deliveredByLastName;
    }

    public void setDeliveredByLastName(String deliveredByLastName) {
        this.deliveredByLastName = deliveredByLastName;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public LocalDateTime getDeliveryDate() {
        return deliveryDate;
    }

    public String getReturnedTo() {
        return returnedTo;
    }

    public void setReturnedTo(String returnedTo) {
        this.returnedTo = returnedTo;
    }

    public LocalDateTime getReturnDate() {
        return returnDate;
    }

    public void setReturnDate(LocalDateTime returnDate) {
        this.returnDate = returnDate;
    }

    public String getReturnNotes() {
        return returnNotes;
    }

    public void setReturnNotes(String returnNotes) {
        this.returnNotes = returnNotes;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}