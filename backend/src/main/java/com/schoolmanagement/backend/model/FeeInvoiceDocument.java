package com.schoolmanagement.backend.model;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.UUID;

@Document(collection = "fee_invoices")
@JsonInclude(JsonInclude.Include.NON_NULL)
public class FeeInvoiceDocument {

    @Id
    @JsonProperty("_id")
    private String id = UUID.randomUUID().toString();

    private String school;
    private String schoolId;
    private String studentId;
    private String classId;

    private String title;
    private String term;
    private Double tuitionAmount = 0.0;
    private Double extraFees = 0.0;
    private Double totalAmount = 0.0;
    private String dueDate;

    // Pending | Paid
    private String status = "Pending";

    private String paymentMethod;
    private String transactionRef;
    private String receiptNumber;
    private String paidByRole;
    private Instant paidAt;

    private Instant createdAt;
    private Instant updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getSchool() { return school; }
    public void setSchool(String school) { this.school = school; }
    public String getSchoolId() { return schoolId; }
    public void setSchoolId(String schoolId) { this.schoolId = schoolId; }
    public String getStudentId() { return studentId; }
    public void setStudentId(String studentId) { this.studentId = studentId; }
    public String getClassId() { return classId; }
    public void setClassId(String classId) { this.classId = classId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getTerm() { return term; }
    public void setTerm(String term) { this.term = term; }
    public Double getTuitionAmount() { return tuitionAmount != null ? tuitionAmount : 0.0; }
    public void setTuitionAmount(Double tuitionAmount) { this.tuitionAmount = tuitionAmount != null ? tuitionAmount : 0.0; }
    public Double getExtraFees() { return extraFees != null ? extraFees : 0.0; }
    public void setExtraFees(Double extraFees) { this.extraFees = extraFees != null ? extraFees : 0.0; }
    public Double getTotalAmount() { return totalAmount != null ? totalAmount : 0.0; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount != null ? totalAmount : 0.0; }
    public String getDueDate() { return dueDate; }
    public void setDueDate(String dueDate) { this.dueDate = dueDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public String getTransactionRef() { return transactionRef; }
    public void setTransactionRef(String transactionRef) { this.transactionRef = transactionRef; }
    public String getReceiptNumber() { return receiptNumber; }
    public void setReceiptNumber(String receiptNumber) { this.receiptNumber = receiptNumber; }
    public String getPaidByRole() { return paidByRole; }
    public void setPaidByRole(String paidByRole) { this.paidByRole = paidByRole; }
    public Instant getPaidAt() { return paidAt; }
    public void setPaidAt(Instant paidAt) { this.paidAt = paidAt; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
