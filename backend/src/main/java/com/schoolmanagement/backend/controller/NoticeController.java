package com.schoolmanagement.backend.controller;

import com.schoolmanagement.backend.model.NoticeDocument;
import com.schoolmanagement.backend.repository.NoticeRepository;
import com.schoolmanagement.backend.service.SchoolService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
public class NoticeController {

    private final NoticeRepository noticeRepository;
    private final SchoolService schoolService;

    public NoticeController(NoticeRepository noticeRepository, SchoolService schoolService) {
        this.noticeRepository = noticeRepository;
        this.schoolService = schoolService;
    }

    @PostMapping("/NoticeCreate")
    public ResponseEntity<?> noticeCreate(@RequestBody Map<String, Object> body) {
        String schoolId = schoolService.resolveSchoolId(SchoolService.firstNonBlank(body, "adminID", "school", "schoolId"));
        NoticeDocument notice = new NoticeDocument();
        notice.setTitle(SchoolService.firstNonBlank(body, "title"));
        notice.setDetails(SchoolService.firstNonBlank(body, "details"));
        notice.setDate(SchoolService.parseInstant(body.get("date")));
        notice.setSchool(schoolId);
        notice.setCreatedAt(Instant.now());
        notice.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(noticeRepository.save(notice));
    }

    @GetMapping("/NoticeList/{id}")
    public ResponseEntity<?> noticeList(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        List<NoticeDocument> notices = noticeRepository.findBySchool(schoolId);
        if (notices.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "No notices found"));
        }
        return ResponseEntity.ok(notices);
    }

    @PutMapping("/Notice/{id}")
    public ResponseEntity<?> updateNotice(@PathVariable String id, @RequestBody Map<String, Object> body) {
        return noticeRepository.findById(id).map(notice -> {
            if (body.containsKey("title")) notice.setTitle(SchoolService.firstNonBlank(body, "title"));
            if (body.containsKey("details")) notice.setDetails(SchoolService.firstNonBlank(body, "details"));
            if (body.containsKey("date")) notice.setDate(SchoolService.parseInstant(body.get("date")));
            notice.setUpdatedAt(Instant.now());
            return ResponseEntity.ok((Object) noticeRepository.save(notice));
        }).orElseGet(() -> ResponseEntity.ok(Map.of("message", "No notice found")));
    }

    @DeleteMapping("/Notice/{id}")
    public ResponseEntity<?> deleteNotice(@PathVariable String id) {
        return noticeRepository.findById(id).map(notice -> {
            noticeRepository.deleteById(id);
            return ResponseEntity.ok((Object) notice);
        }).orElseGet(() -> ResponseEntity.ok(Map.of("message", "No notice found")));
    }

    @DeleteMapping("/Notices/{id}")
    public ResponseEntity<?> deleteNotices(@PathVariable String id) {
        String schoolId = schoolService.resolveSchoolId(id);
        long deletedCount = noticeRepository.deleteBySchool(schoolId);
        if (deletedCount == 0) {
            return ResponseEntity.ok(Map.of("message", "No notices found to delete"));
        }
        return ResponseEntity.ok(Map.of("deletedCount", deletedCount));
    }
}
