package com.unicore;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.unicore.entity.*;
import com.unicore.repository.*;
import com.unicore.service.DataSeederService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:unicore_cohort_test;MODE=MySQL;DB_CLOSE_DELAY=-1",
    "unicore.demo.sample-data=true", "unicore.demo.seed-accounts=true",
    "unicore.demo.seed-cohort=true", "unicore.demo.student.password=TestDemoStudent-123",
    "unicore.demo.faculty.password=TestDemoFaculty-123",
    "unicore.demo.cohort-secret=synthetic-test-only-cohort-secret-123456789"
})
@AutoConfigureMockMvc
@DirtiesContext
class DemoCohortIntegrationTest {
    @Autowired UserRepository users;
    @Autowired CourseRepository courses;
    @Autowired EnrollmentRepository enrollments;
    @Autowired ApprovedStudentRepository approvedStudents;
    @Autowired ApprovedFacultyRepository approvedFaculty;
    @Autowired StudentProfileRepository profiles;
    @Autowired AttendanceRecordRepository attendance;
    @Autowired FeeRecordRepository fees;
    @Autowired DocumentRepository documents;
    @Autowired DataSeederService seeder;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired PasswordEncoder encoder;

    @Test
    @Transactional
    void cohortIsConsistentAuthorizedAndSafeOnRestart() throws Exception {
        assertEquals(60, users.countByRoleAndStatus(Role.STUDENT, UserStatus.ACTIVE));
        assertEquals(10, users.countByRoleAndStatus(Role.FACULTY, UserStatus.ACTIVE));
        assertEquals(60, approvedStudents.count());
        assertEquals(10, approvedFaculty.count());
        assertEquals(45, courses.count());
        assertEquals(90, enrollments.countCurrentEnrollments());
        assertEquals(1350, attendance.count());
        assertEquals(180, fees.count());
        assertEquals(180, documents.count());
        for (Course c : courses.findAll()) {
            assertNotNull(c.getInstructor(), c.getCourseCode());
            assertEquals(c.getDepartment(), c.getInstructor().getDepartment(), c.getCourseCode());
            assertEquals(2, enrollments.findCurrentByCourseId(c.getId()).size(), c.getCourseCode());
            for (Enrollment e : enrollments.findCurrentByCourseId(c.getId())) {
                assertEquals(c.getSemester(), e.getStudent().getStudentProfile().getCurrentSemester());
                assertEquals(15, attendance.countByStudentIdAndCourseId(e.getStudent().getId(), c.getId()));
            }
        }
        for (StudentProfile p : profiles.findAll()) {
            assertFalse(enrollments.findCurrentByStudentId(p.getUser().getId()).isEmpty());
        }
        String admin = login("admin@unicore.edu", "Admin@UniCore2026");
        mvc.perform(get("/api/admin/dashboard").header("Authorization", admin))
                .andExpect(status().isOk()).andExpect(jsonPath("$.activeStudents").value(60))
                .andExpect(jsonPath("$.activeFaculty").value(10)).andExpect(jsonPath("$.currentEnrollments").value(90));
        String student = login("bca.stu001@unicore.edu", "TestDemoStudent-123");
        mvc.perform(get("/api/student/me/dashboard").header("Authorization", student))
                .andExpect(status().isOk()).andExpect(jsonPath("$.enrolledCoursesCount").value(3));
        mvc.perform(get("/api/student/me/attendance").header("Authorization", student))
                .andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(3));
        String other = login("bca.stu002@unicore.edu", derived("BCA-STU-002"));
        mvc.perform(get("/api/student/me/dashboard").header("Authorization", other))
                .andExpect(status().isOk()).andExpect(jsonPath("$.studentId").value("BCA-STU-002"));
        String faculty = login("bca.fac001@unicore.edu", "TestDemoFaculty-123");
        String faculty2 = login("bca.fac002@unicore.edu", derived("BCA-FAC-002"));
        Course java = courses.findByCourseCode("BCA201").orElseThrow();
        mvc.perform(get("/api/faculty/courses/" + java.getId() + "/students").header("Authorization", faculty))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalEnrolled").value(2));
        mvc.perform(get("/api/faculty/courses/" + java.getId() + "/students").header("Authorization", faculty2))
                .andExpect(status().isForbidden());
        mvc.perform(get("/api/faculty/me/active-students").header("Authorization", faculty))
                .andExpect(status().isOk()).andExpect(jsonPath("$.activeStudents").value(10));
        mvc.perform(get("/api/admin/dashboard").header("Authorization", student))
                .andExpect(status().isForbidden());

        // Restart safely: preserve administrator changes and disabled identities.
        User disabled = users.findByEmail("bca.stu001@unicore.edu").orElseThrow();
        disabled.setStatus(UserStatus.INACTIVE);
        String hash = encoder.encode("ChangedTestPassword-123");
        disabled.setPasswordHash(hash);
        users.saveAndFlush(disabled);
        User alternate = users.findByEmail("bca.fac002@unicore.edu").orElseThrow();
        java.setInstructor(alternate);
        courses.saveAndFlush(java);
        seeder.run();
        assertEquals(60, users.countByRole(Role.STUDENT));
        assertEquals(59, users.countByRoleAndStatus(Role.STUDENT, UserStatus.ACTIVE));
        assertEquals(hash, users.findById(disabled.getId()).orElseThrow().getPasswordHash());
        assertEquals(alternate.getId(), courses.findById(java.getId()).orElseThrow().getInstructor().getId());
        assertEquals(90, enrollments.count());
        assertEquals(87, enrollments.countCurrentEnrollments());
        assertEquals(1350, attendance.count());
        mvc.perform(get("/api/faculty/courses/" + java.getId() + "/students").header("Authorization", faculty2))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalEnrolled").value(1));
        User promoted = users.findByEmail("bca.stu002@unicore.edu").orElseThrow();
        long previousEnrollments = enrollments.findByStudentId(promoted.getId()).size();
        mvc.perform(put("/api/admin/students/" + promoted.getId()).header("Authorization", admin)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"currentSemester\":3}"))
                .andExpect(status().isOk());
        assertEquals(previousEnrollments + 3, enrollments.findByStudentId(promoted.getId()).size());
        assertEquals(3, enrollments.findCurrentByStudentId(promoted.getId()).size());
        assertTrue(attendance.findCurrentByStudentId(promoted.getId()).isEmpty());
        mvc.perform(get("/api/student/me/dashboard").header("Authorization", other))
                .andExpect(status().isOk()).andExpect(jsonPath("$.semester").value(3))
                .andExpect(jsonPath("$.overallAttendancePercent").isEmpty());
        Course old = courses.findByCourseCode("BCA101").orElseThrow();
        mvc.perform(get("/api/faculty/courses/" + old.getId() + "/students").header("Authorization", faculty))
                .andExpect(status().isOk()).andExpect(jsonPath("$.totalEnrolled").value(1));

    }

    private String login(String email, String password) throws Exception {
        var response = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content(json.writeValueAsString(Map.of("email", email, "password", password))))
                .andExpect(status().isOk()).andReturn();
        return "Bearer " + json.readTree(response.getResponse().getContentAsString()).get("token").asText();
    }

    private String derived(String id) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec("synthetic-test-only-cohort-secret-123456789".getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(id.getBytes(StandardCharsets.UTF_8)));
    }
}
