package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.FeeInvoiceDocument;
import com.schoolmanagement.backend.model.SchoolDocument;
import com.schoolmanagement.backend.model.UserDocument;
import com.schoolmanagement.backend.repository.FeeInvoiceRepository;
import com.schoolmanagement.backend.repository.SchoolRepository;
import com.schoolmanagement.backend.repository.UserRepository;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.Year;
import java.util.*;

@RestController
public class FeeController {

    private final FeeInvoiceRepository feeInvoiceRepository;
    private final SchoolRepository schoolRepository;
    private final UserRepository userRepository;
    private final SchoolService schoolService;

    public FeeController(
            FeeInvoiceRepository feeInvoiceRepository,
            SchoolRepository schoolRepository,
            UserRepository userRepository,
            SchoolService schoolService
    ) {
        this.feeInvoiceRepository = feeInvoiceRepository;
        this.schoolRepository = schoolRepository;
        this.userRepository = userRepository;
        this.schoolService = schoolService;
    }

    @PostMapping("/Fees/Create")
    public ResponseEntity<?> createInvoices(@RequestBody Map<String, Object> body) {
        String schoolRef = SchoolService.firstNonBlank(body, "adminID", "school", "schoolId");
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(schoolRef);
        if (optSchool.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "School not found"));
        }
        SchoolDocument school = optSchool.get();

        String studentId = SchoolService.firstNonBlank(body, "studentId");
        String classId = SchoolService.firstNonBlank(body, "classId", "sclassName");
        String title = SchoolService.firstNonBlank(body, "title");
        String term = SchoolService.firstNonBlank(body, "term");
        String dueDate = SchoolService.firstNonBlank(body, "dueDate");
        double tuition = parseDouble(body.get("tuitionAmount"), 0.0);
        double extra = parseDouble(body.get("extraFees"), 0.0);
        double total = tuition + extra;

        if (title == null || total <= 0) {
            return ResponseEntity.ok(Map.of("message", "Fee title and positive fee amount are required"));
        }

        List<UserDocument> targets;
        if (studentId != null) {
            targets = userRepository.findById(studentId)
                    .filter(u -> "Student".equals(u.getRole()))
                    .map(List::of)
                    .orElse(List.of());
        } else if (classId != null) {
            targets = userRepository.findBySclassNameAndRole(classId, "Student");
        } else {
            targets = userRepository.findBySchoolAndRole(school.getId(), "Student");
        }

        if (targets.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No students found for fee assignment"));
        }

        Instant now = Instant.now();
        List<FeeInvoiceDocument> toSave = new ArrayList<>();
        for (UserDocument stu : targets) {
            FeeInvoiceDocument inv = new FeeInvoiceDocument();
            inv.setSchool(school.getId());
            inv.setSchoolId(school.getSchoolId());
            inv.setStudentId(stu.getId());
            inv.setClassId(stu.getSclassName());
            inv.setTitle(title);
            inv.setTerm(term != null ? term : "Academic Year " + Year.now().getValue());
            inv.setTuitionAmount(tuition);
            inv.setExtraFees(extra);
            inv.setTotalAmount(total);
            inv.setDueDate(dueDate);
            inv.setStatus("Pending");
            inv.setCreatedAt(now);
            inv.setUpdatedAt(now);
            toSave.add(inv);
        }

        List<FeeInvoiceDocument> saved = feeInvoiceRepository.saveAll(toSave);
        return ResponseEntity.ok(Map.of(
                "createdCount", saved.size(),
                "message", "Created " + saved.size() + " fee invoice(s)."
        ));
    }

    @GetMapping("/Fees/School/{id}")
    public ResponseEntity<?> listSchoolFees(@PathVariable String id) {
        Optional<SchoolDocument> optSchool = schoolService.resolveSchool(id);
        if (optSchool.isEmpty()) {
            return ResponseEntity.ok(Map.of("invoices", List.of(), "summary", emptySummary()));
        }
        SchoolDocument school = optSchool.get();
        List<FeeInvoiceDocument> invoices = feeInvoiceRepository.findBySchool(school.getId()).stream()
                .sorted(Comparator.comparing(
                        (FeeInvoiceDocument f) -> f.getCreatedAt() != null ? f.getCreatedAt() : Instant.EPOCH
                ).reversed())
                .toList();

        Map<String, UserDocument> studentMap = new HashMap<>();
        userRepository.findBySchoolAndRole(school.getId(), "Student")
                .forEach(s -> studentMap.put(s.getId(), s));

        List<Map<String, Object>> populated = invoices.stream()
                .map(inv -> toPopulatedInvoice(inv, studentMap.get(inv.getStudentId())))
                .toList();

        return ResponseEntity.ok(Map.of(
                "invoices", populated,
                "summary", buildSummary(invoices)
        ));
    }

    @GetMapping("/Fees/Student/{studentId}")
    public ResponseEntity<?> listStudentFees(@PathVariable String studentId) {
        Optional<UserDocument> optStu = userRepository.findById(studentId)
                .filter(u -> "Student".equals(u.getRole()));
        if (optStu.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Student not found"));
        }
        UserDocument stu = optStu.get();
        List<FeeInvoiceDocument> invoices = feeInvoiceRepository.findByStudentId(stu.getId()).stream()
                .sorted(Comparator.comparing(
                        (FeeInvoiceDocument f) -> f.getCreatedAt() != null ? f.getCreatedAt() : Instant.EPOCH
                ).reversed())
                .toList();

        List<Map<String, Object>> populated = invoices.stream()
                .map(inv -> toPopulatedInvoice(inv, stu))
                .toList();

        return ResponseEntity.ok(Map.of(
                "invoices", populated,
                "summary", buildSummary(invoices)
        ));
    }

    @PostMapping("/Fees/Pay/{invoiceId}")
    public ResponseEntity<?> payInvoice(
            @PathVariable String invoiceId,
            @RequestBody(required = false) Map<String, Object> body,
            Authentication authentication
    ) {
        Optional<FeeInvoiceDocument> opt = feeInvoiceRepository.findById(invoiceId);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Invoice not found"));
        }
        FeeInvoiceDocument inv = opt.get();
        if ("Paid".equalsIgnoreCase(inv.getStatus())) {
            UserDocument stu = userRepository.findById(inv.getStudentId()).orElse(null);
            return ResponseEntity.ok(toPopulatedInvoice(inv, stu));
        }

        Map<String, Object> payload = body != null ? body : Map.of();
        String method = SchoolService.firstNonBlank(payload, "paymentMethod");
        String txRef = SchoolService.firstNonBlank(payload, "transactionRef");

        String actorRole = "Student";
        if (authentication != null) {
            for (GrantedAuthority ga : authentication.getAuthorities()) {
                if ("ROLE_ADMIN".equals(ga.getAuthority())) {
                    actorRole = "Admin";
                }
            }
        }

        Instant now = Instant.now();
        String suffix = UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        inv.setStatus("Paid");
        inv.setPaymentMethod(method != null ? method : "UPI");
        inv.setTransactionRef(txRef != null ? txRef : "TXN-" + Year.now().getValue() + "-" + suffix);
        inv.setReceiptNumber("RCPT-" + Year.now().getValue() + "-" + suffix);
        inv.setPaidByRole(actorRole);
        inv.setPaidAt(now);
        inv.setUpdatedAt(now);

        FeeInvoiceDocument saved = feeInvoiceRepository.save(inv);
        UserDocument stu = inv.getStudentId() != null
                ? userRepository.findById(inv.getStudentId()).orElse(null)
                : null;
        return ResponseEntity.ok(toPopulatedInvoice(saved, stu));
    }

    @DeleteMapping("/Fees/{invoiceId}")
    public ResponseEntity<?> deleteInvoice(@PathVariable String invoiceId) {
        if (!feeInvoiceRepository.existsById(invoiceId)) {
            return ResponseEntity.ok(Map.of("message", "Invoice not found"));
        }
        feeInvoiceRepository.deleteById(invoiceId);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    private Map<String, Object> toPopulatedInvoice(FeeInvoiceDocument inv, UserDocument stu) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("_id", inv.getId());
        m.put("title", inv.getTitle());
        m.put("term", inv.getTerm());
        m.put("tuitionAmount", inv.getTuitionAmount());
        m.put("extraFees", inv.getExtraFees());
        m.put("totalAmount", inv.getTotalAmount());
        m.put("dueDate", inv.getDueDate());
        m.put("status", inv.getStatus());
        m.put("paymentMethod", inv.getPaymentMethod());
        m.put("transactionRef", inv.getTransactionRef());
        m.put("receiptNumber", inv.getReceiptNumber());
        m.put("paidByRole", inv.getPaidByRole());
        m.put("paidAt", inv.getPaidAt());
        m.put("createdAt", inv.getCreatedAt());
        if (stu != null) {
            Map<String, Object> sMap = new LinkedHashMap<>();
            sMap.put("_id", stu.getId());
            sMap.put("name", stu.getName());
            sMap.put("rollNum", stu.getRollNum());
            sMap.put("sclassName", schoolService.findClassSummary(stu.getSclassName()));
            m.put("student", sMap);
        }
        return m;
    }

    private Map<String, Object> buildSummary(List<FeeInvoiceDocument> list) {
        double totalBilled = 0;
        double totalCollected = 0;
        double totalPending = 0;
        int paidCount = 0;
        int pendingCount = 0;
        for (FeeInvoiceDocument inv : list) {
            double amt = inv.getTotalAmount();
            totalBilled += amt;
            if ("Paid".equalsIgnoreCase(inv.getStatus())) {
                totalCollected += amt;
                paidCount++;
            } else {
                totalPending += amt;
                pendingCount++;
            }
        }
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalBilled", totalBilled);
        summary.put("totalCollected", totalCollected);
        summary.put("totalPending", totalPending);
        summary.put("paidCount", paidCount);
        summary.put("pendingCount", pendingCount);
        return summary;
    }

    private Map<String, Object> emptySummary() {
        return buildSummary(List.of());
    }

    private static double parseDouble(Object val, double fallback) {
        if (val == null) return fallback;
        try {
            return Double.parseDouble(String.valueOf(val).trim());
        } catch (NumberFormatException e) {
            return fallback;
        }
    }
}
