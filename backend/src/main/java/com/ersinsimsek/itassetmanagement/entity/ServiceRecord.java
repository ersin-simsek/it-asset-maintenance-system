package com.ersinsimsek.itassetmanagement.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

@Entity
@Table(name = "service_records")
public class ServiceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull(message = "Device is required")
    @ManyToOne
    @JoinColumn(name = "device_id", nullable = false)
    private Device device;

    @NotBlank(message = "Reported problem is required")
    @Size(max = 2000, message = "Reported problem must not exceed 2000 characters")
    @Column(name = "reported_problem", nullable = false, length = 2000)
    private String reportedProblem;

    @Size(max = 3000, message = "Diagnosis must not exceed 3000 characters")
    @Column(length = 3000)
    private String diagnosis;

    @Size(max = 3000, message = "Action taken must not exceed 3000 characters")
    @Column(name = "action_taken", length = 3000)
    private String actionTaken;

    @Size(max = 150, message = "Technician name must not exceed 150 characters")
    @Column(name = "technician_name", length = 150)
    private String technicianName;

    @NotNull(message = "Priority is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MaintenancePriority priority = MaintenancePriority.MEDIUM;

    @NotNull(message = "Maintenance status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MaintenanceStatus status = MaintenanceStatus.RECEIVED;

    @Column(name = "opened_at", nullable = false, updatable = false)
    private LocalDateTime openedAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Size(max = 3000, message = "Notes must not exceed 3000 characters")
    @Column(length = 3000)
    private String notes;

    public ServiceRecord() {
    }

    @PrePersist
    public void setOpenedAtBeforeInsert() {
        if (openedAt == null) {
            openedAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public Device getDevice() {
        return device;
    }

    public void setDevice(Device device) {
        this.device = device;
    }

    public String getReportedProblem() {
        return reportedProblem;
    }

    public void setReportedProblem(String reportedProblem) {
        this.reportedProblem = reportedProblem;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getActionTaken() {
        return actionTaken;
    }

    public void setActionTaken(String actionTaken) {
        this.actionTaken = actionTaken;
    }

    public String getTechnicianName() {
        return technicianName;
    }

    public void setTechnicianName(String technicianName) {
        this.technicianName = technicianName;
    }

    public MaintenancePriority getPriority() {
        return priority;
    }

    public void setPriority(MaintenancePriority priority) {
        this.priority = priority;
    }

    public MaintenanceStatus getStatus() {
        return status;
    }

    public void setStatus(MaintenanceStatus status) {
        this.status = status;
    }

    public LocalDateTime getOpenedAt() {
        return openedAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}