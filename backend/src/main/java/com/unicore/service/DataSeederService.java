package com.unicore.service;

import com.unicore.entity.*;
import com.unicore.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Base64;
import java.nio.charset.StandardCharsets;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.Arrays;
import java.util.List;

@Component
public class DataSeederService implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final ApprovedStudentRepository approvedStudentRepository;
    private final ApprovedFacultyRepository approvedFacultyRepository;
    private final CourseRepository courseRepository;
    private final NotificationRepository notificationRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final StudentDataInitializerService studentDataInitializerService;
    private final FacultyProfileRepository facultyProfileRepository;
    private final FacultyDataInitializerService facultyDataInitializerService;
    private final PasswordEncoder passwordEncoder;

    @Value("${unicore.admin.email}")
    private String adminEmail;

    @Value("${unicore.admin.name}")
    private String adminName;

    @Value("${unicore.admin.password}")
    private String adminPassword;

    @Value("${unicore.admin.department}")
    private String adminDepartment;

    @Value("${unicore.demo.sample-data:false}")
    private boolean sampleData;

    @Value("${unicore.demo.seed-accounts:false}")
    private boolean seedDemoAccounts;

    @Value("${unicore.demo.seed-cohort:false}")
    private boolean seedCohort;

    @Value("${unicore.demo.cohort-secret:}")
    private String cohortSecret;

    @Value("${unicore.demo.student.id:BCA-STU-001}")
    private String demoStudentId;

    @Value("${unicore.demo.student.email:bca.stu001@unicore.edu}")
    private String demoStudentEmail;

    @Value("${unicore.demo.student.password:}")
    private String demoStudentPassword;

    @Value("${unicore.demo.faculty.id:BCA-FAC-001}")
    private String demoFacultyId;

    @Value("${unicore.demo.faculty.email:bca.fac001@unicore.edu}")
    private String demoFacultyEmail;

    @Value("${unicore.demo.faculty.password:}")
    private String demoFacultyPassword;

    public DataSeederService(DepartmentRepository departmentRepository,
                              UserRepository userRepository,
                              ApprovedStudentRepository approvedStudentRepository,
                              ApprovedFacultyRepository approvedFacultyRepository,
                              CourseRepository courseRepository,
                              NotificationRepository notificationRepository,
                              StudentProfileRepository studentProfileRepository,
                              StudentDataInitializerService studentDataInitializerService,
                              FacultyProfileRepository facultyProfileRepository,
                              FacultyDataInitializerService facultyDataInitializerService,
                              PasswordEncoder passwordEncoder) {
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.approvedStudentRepository = approvedStudentRepository;
        this.approvedFacultyRepository = approvedFacultyRepository;
        this.courseRepository = courseRepository;
        this.notificationRepository = notificationRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.studentDataInitializerService = studentDataInitializerService;
        this.facultyProfileRepository = facultyProfileRepository;
        this.facultyDataInitializerService = facultyDataInitializerService;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (seedDemoAccounts && (!sampleData || demoStudentPassword.isBlank() || demoFacultyPassword.isBlank())) {
            throw new IllegalStateException("Demo accounts require sample data and both demo passwords.");
        }
        if (seedCohort && (!sampleData || !seedDemoAccounts || cohortSecret.length() < 32
                || cohortSecret.equals(demoStudentPassword) || cohortSecret.equals(demoFacultyPassword)
                || cohortSecret.equals(adminPassword))) {
            throw new IllegalStateException("Demo cohort requires both demo flags and a separate secret of at least 32 characters.");
        }
        seedDepartments();
        seedAdmin();
        if (!sampleData) return;
        seedApprovedStudents();
        seedApprovedFaculty();
        seedCourses();
        seedNotifications();
        if (seedDemoAccounts) {
            if (seedCohort) {
                seedCohortAccounts();
            } else {
                approvedStudentRepository.findByStudentId(demoStudentId)
                        .filter(a -> a.getCollegeEmail().equalsIgnoreCase(demoStudentEmail))
                        .ifPresent(a -> activateStudent(a, demoStudentPassword));
                approvedFacultyRepository.findByFacultyId(demoFacultyId)
                        .filter(a -> a.getCollegeEmail().equalsIgnoreCase(demoFacultyEmail))
                        .ifPresent(a -> activateFaculty(a, demoFacultyPassword));
            }
        }
    }

    private void seedDepartments() {
        if (departmentRepository.count() == 0) {
            List<Department> departments = Arrays.asList(
                    new Department("Bachelor of Computer Applications", "BCA", true),
                    new Department("B.Sc Computer Science", "BSCS", true),
                    new Department("Bachelor of Commerce", "BCOM", true),
                    new Department("Bachelor of Business Administration", "BBA", true),
                    new Department("B.Sc Mathematics", "BSM", true)
            );
            departmentRepository.saveAll(departments);
        }
    }

    private void seedAdmin() {
        // Bootstrap only. Restarts must preserve changed passwords and disabled accounts.
        if (userRepository.findByEmail(adminEmail).isPresent()) return;
        if (adminPassword.isBlank()) {
            throw new IllegalStateException("Set ADMIN_PASSWORD to create the initial administrator.");
        }
        User admin = new User();
        admin.setName(adminName);
        admin.setEmail(adminEmail);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        admin.setDepartment(adminDepartment);
        admin.setStatus(UserStatus.ACTIVE);
        userRepository.save(admin);
    }

    private List<ApprovedStudent> builtInStudents() {
        return Arrays.asList(
                    // 1. BCA (5 students)
                    new ApprovedStudent("BCA-STU-001", "Sanjai Karthikeyan", "bca.stu001@unicore.edu", "BCA", 2024, 2, true),
                    new ApprovedStudent("BCA-STU-002", "Aravind Mohan", "bca.stu002@unicore.edu", "BCA", 2024, 1, true),
                    new ApprovedStudent("BCA-STU-003", "Kavitha Sundar", "bca.stu003@unicore.edu", "BCA", 2023, 4, true),
                    new ApprovedStudent("BCA-STU-004", "Deepak Raj", "bca.stu004@unicore.edu", "BCA", 2023, 3, true),
                    new ApprovedStudent("BCA-STU-005", "Harini Vijay", "bca.stu005@unicore.edu", "BCA", 2022, 6, true),

                    // 2. BSCS (5 students)
                    new ApprovedStudent("BSCS-STU-001", "Rahul Sharma", "bscs.stu001@unicore.edu", "BSCS", 2024, 2, true),
                    new ApprovedStudent("BSCS-STU-002", "Sneha Patel", "bscs.stu002@unicore.edu", "BSCS", 2024, 1, true),
                    new ApprovedStudent("BSCS-STU-003", "Karthik Raja", "bscs.stu003@unicore.edu", "BSCS", 2023, 4, true),
                    new ApprovedStudent("BSCS-STU-004", "Divya Menon", "bscs.stu004@unicore.edu", "BSCS", 2023, 3, true),
                    new ApprovedStudent("BSCS-STU-005", "Aditya Varma", "bscs.stu005@unicore.edu", "BSCS", 2022, 5, true),

                    // 3. BCOM (5 students)
                    new ApprovedStudent("BCOM-STU-001", "Manoj Kumar", "bcom.stu001@unicore.edu", "BCOM", 2024, 2, true),
                    new ApprovedStudent("BCOM-STU-002", "Pooja Hegde", "bcom.stu002@unicore.edu", "BCOM", 2024, 1, true),
                    new ApprovedStudent("BCOM-STU-003", "Suresh Raina", "bcom.stu003@unicore.edu", "BCOM", 2023, 4, true),
                    new ApprovedStudent("BCOM-STU-004", "Ananya Iyer", "bcom.stu004@unicore.edu", "BCOM", 2023, 3, true),
                    new ApprovedStudent("BCOM-STU-005", "Vikas Gupta", "bcom.stu005@unicore.edu", "BCOM", 2022, 6, true),

                    // 4. BBA (5 students)
                    new ApprovedStudent("BBA-STU-001", "Rohan Mehra", "bba.stu001@unicore.edu", "BBA", 2024, 2, true),
                    new ApprovedStudent("BBA-STU-002", "Tara Singh", "bba.stu002@unicore.edu", "BBA", 2024, 1, true),
                    new ApprovedStudent("BBA-STU-003", "Nikhil Joshi", "bba.stu003@unicore.edu", "BBA", 2023, 4, true),
                    new ApprovedStudent("BBA-STU-004", "Ritu Sethi", "bba.stu004@unicore.edu", "BBA", 2023, 3, true),
                    new ApprovedStudent("BBA-STU-005", "Gaurav Sen", "bba.stu005@unicore.edu", "BBA", 2022, 5, true),

                    // 5. BSM (5 students)
                    new ApprovedStudent("BSM-STU-001", "Siddharth Raman", "bsm.stu001@unicore.edu", "BSM", 2024, 2, true),
                    new ApprovedStudent("BSM-STU-002", "Meera Nair", "bsm.stu002@unicore.edu", "BSM", 2024, 1, true),
                    new ApprovedStudent("BSM-STU-003", "Arun Prakash", "bsm.stu003@unicore.edu", "BSM", 2023, 4, true),
                    new ApprovedStudent("BSM-STU-004", "Bhavna Jain", "bsm.stu004@unicore.edu", "BSM", 2023, 3, true),
                    new ApprovedStudent("BSM-STU-005", "Kiran Roy", "bsm.stu005@unicore.edu", "BSM", 2022, 6, true)
            );
    }

    private void seedApprovedStudents() {
        if (approvedStudentRepository.count() == 0) approvedStudentRepository.saveAll(builtInStudents());
    }

    private List<ApprovedFaculty> builtInFaculty() {
        return Arrays.asList(
                    // 1. BCA (2 faculty)
                    new ApprovedFaculty("BCA-FAC-001", "Dr. K. Sharma", "bca.fac001@unicore.edu", "BCA", true),
                    new ApprovedFaculty("BCA-FAC-002", "Prof. S. Ranganathan", "bca.fac002@unicore.edu", "BCA", true),

                    // 2. BSCS (2 faculty)
                    new ApprovedFaculty("BSCS-FAC-001", "Dr. Anita Desai", "bscs.fac001@unicore.edu", "BSCS", true),
                    new ApprovedFaculty("BSCS-FAC-002", "Prof. R. Balaji", "bscs.fac002@unicore.edu", "BSCS", true),

                    // 3. BCOM (2 faculty)
                    new ApprovedFaculty("BCOM-FAC-001", "Dr. P. Venkatraman", "bcom.fac001@unicore.edu", "BCOM", true),
                    new ApprovedFaculty("BCOM-FAC-002", "Prof. Sunita Aggarwal", "bcom.fac002@unicore.edu", "BCOM", true),

                    // 4. BBA (2 faculty)
                    new ApprovedFaculty("BBA-FAC-001", "Dr. Rajiv Singhania", "bba.fac001@unicore.edu", "BBA", true),
                    new ApprovedFaculty("BBA-FAC-002", "Prof. Nalini Swaminathan", "bba.fac002@unicore.edu", "BBA", true),

                    // 5. BSM (2 faculty)
                    new ApprovedFaculty("BSM-FAC-001", "Dr. T. S. Narayanan", "bsm.fac001@unicore.edu", "BSM", true),
                    new ApprovedFaculty("BSM-FAC-002", "Prof. Geetha Krishnan", "bsm.fac002@unicore.edu", "BSM", true)
            );
    }

    private void seedApprovedFaculty() {
        if (approvedFacultyRepository.count() == 0) approvedFacultyRepository.saveAll(builtInFaculty());
    }

    private void seedCourses() {
        if (courseRepository.count() == 0) {
            List<Course> courses = Arrays.asList(
                    // BCA Courses
                    new Course("BCA101", "Programming in C", "BCA", 1, 4),
                    new Course("BCA102", "Digital Logic", "BCA", 1, 3),
                    new Course("BCA103", "Mathematics for Computing", "BCA", 1, 4),

                    new Course("BCA201", "Object Oriented Programming in Java", "BCA", 2, 4),
                    new Course("BCA202", "Data Structures & Algorithms", "BCA", 2, 4),
                    new Course("BCA203", "Database Management Systems", "BCA", 2, 3),

                    new Course("BCA301", "Operating Systems", "BCA", 3, 4),
                    new Course("BCA302", "Web Technologies", "BCA", 3, 3),
                    new Course("BCA303", "Computer Networks", "BCA", 3, 4),

                    new Course("BCA401", "Software Engineering", "BCA", 4, 3),
                    new Course("BCA402", "Python Programming", "BCA", 4, 4),
                    new Course("BCA403", "Cloud Computing", "BCA", 4, 3),

                    new Course("BCA501", "Machine Learning Foundations", "BCA", 5, 4),
                    new Course("BCA502", "Mobile Application Development", "BCA", 5, 3),
                    new Course("BCA503", "Information Security", "BCA", 5, 3),

                    new Course("BCA601", "Major Project", "BCA", 6, 6),
                    new Course("BCA602", "Artificial Intelligence", "BCA", 6, 4),

                    // BSCS Courses
                    new Course("BSCS101", "Computer Fundamentals", "BSCS", 1, 4),
                    new Course("BSCS201", "Data Structures", "BSCS", 2, 4),
                    new Course("BSCS202", "Discrete Mathematics", "BSCS", 2, 3),
                    new Course("BSCS301", "Computer Architecture", "BSCS", 3, 4),
                    new Course("BSCS401", "Design & Analysis of Algorithms", "BSCS", 4, 4),

                    // BCOM Courses
                    new Course("BCOM101", "Financial Accounting", "BCOM", 1, 4),
                    new Course("BCOM201", "Business Law", "BCOM", 2, 3),
                    new Course("BCOM202", "Corporate Accounting", "BCOM", 2, 4),
                    new Course("BCOM301", "Cost Accounting", "BCOM", 3, 4),
                    new Course("BCOM401", "Income Tax Law", "BCOM", 4, 4),

                    // BBA Courses
                    new Course("BBA101", "Principles of Management", "BBA", 1, 3),
                    new Course("BBA201", "Marketing Management", "BBA", 2, 4),
                    new Course("BBA202", "Organizational Behavior", "BBA", 2, 3),
                    new Course("BBA301", "Human Resource Management", "BBA", 3, 4),
                    new Course("BBA401", "Financial Management", "BBA", 4, 4),

                    // BSM Courses
                    new Course("BSM101", "Calculus I", "BSM", 1, 4),
                    new Course("BSM201", "Linear Algebra", "BSM", 2, 4),
                    new Course("BSM202", "Differential Equations", "BSM", 2, 3),
                    new Course("BSM301", "Real Analysis", "BSM", 3, 4),
                    new Course("BSM401", "Numerical Methods", "BSM", 4, 4)
            );
            courseRepository.saveAll(courses);
        }

        // Add only missing catalog entries in the opt-in expanded demo.
        if (seedCohort) {
            List<Course> additional = List.of(
                    new Course("BSCS501", "Software Testing", "BSCS", 5, 4),
                    new Course("BSCS601", "Computer Science Project", "BSCS", 6, 4),
                    new Course("BCOM501", "Auditing", "BCOM", 5, 4),
                    new Course("BCOM601", "Financial Management", "BCOM", 6, 4),
                    new Course("BBA501", "Operations Management", "BBA", 5, 4),
                    new Course("BBA601", "Business Strategy", "BBA", 6, 4),
                    new Course("BSM501", "Probability and Statistics", "BSM", 5, 4),
                    new Course("BSM601", "Optimization Techniques", "BSM", 6, 4));
            for (Course course : additional) {
                if (departmentActive(course.getDepartment()) && !courseRepository.existsByCourseCode(course.getCourseCode())) {
                    courseRepository.save(course);
                }
            }
        }
    }

    private void seedNotifications() {
        if (notificationRepository.count() == 0) {
            List<Notification> notifications = Arrays.asList(
                    new Notification(
                            "[DEMO] Semester Registration Notice",
                            "Registration for the upcoming semester examinations will open next Monday. Please clear pending fees.",
                            NotificationType.EXAM,
                            null, null, true,
                            LocalDateTime.now().plusDays(30)
                    ),
                    new Notification(
                            "[DEMO] Library Books Return Reminder",
                            "Students are reminded to return overdue books to avoid late fines before end-semester evaluation.",
                            NotificationType.GENERAL,
                            null, null, true,
                            LocalDateTime.now().plusDays(15)
                    ),
                    new Notification(
                            "[DEMO] BCA Department Seminar",
                            "Special guest lecture on Modern Cloud Architecture scheduled this Friday at 10:00 AM.",
                            NotificationType.DEPARTMENT,
                            "BCA", null, true,
                            LocalDateTime.now().plusDays(7)
                    ),
                    new Notification(
                            "[DEMO] Tuition Fee Payment Deadline",
                            "The due date for Semester Tuition Fee payment is approaching. Check the Fees section for balance details.",
                            NotificationType.FEE,
                            null, null, true,
                            LocalDateTime.now().plusDays(20)
                    ),
                    new Notification(
                            "[DEMO] Campus Placement Drive (Archived)",
                            "Annual campus recruitment drive registration has concluded. Shortlisted candidates have been notified via departmental email.",
                            NotificationType.GENERAL,
                            null, null, true,
                            LocalDateTime.of(2026, 9, 20, 0, 0)
                    )
            );
            notificationRepository.saveAll(notifications);
        }
    }

    // Activate only explicitly built-in records with matching IDs and emails;
    // never reactivate disabled accounts, reset passwords or take over a conflicting identity.
    private void seedCohortAccounts() {
        List<ApprovedStudent> expected = new ArrayList<>(builtInStudents());
        for (String dept : List.of("BCA", "BSCS", "BCOM", "BBA", "BSM")) {
            int number = 6;
            for (int semester = 1; semester <= 6; semester++) {
                final int sem = semester;
                long existing = expected.stream().filter(a -> dept.equals(a.getDepartment())
                        && a.getCurrentSemester() == sem).count();
                for (long i = existing; i < 2; i++) {
                    String suffix = String.format(Locale.ROOT, "%03d", number++);
                    String id = dept + "-STU-" + suffix;
                    String email = dept.toLowerCase(Locale.ROOT) + ".stu" + suffix + "@unicore.edu";
                    expected.add(new ApprovedStudent(id, "Demo " + dept + " Student " + suffix,
                            email, dept, 2024 - (semester - 1) / 2, semester, true));
                }
            }
        }
        for (ApprovedStudent template : expected) {
            if (!departmentActive(template.getDepartment())) continue;
            Optional<ApprovedStudent> match = approvedStudentRepository.findByStudentId(template.getStudentId());
            if (match.isEmpty() && approvedStudentRepository.findByCollegeEmail(template.getCollegeEmail()).isEmpty()
                    && !userRepository.existsByEmail(template.getCollegeEmail())
                    && !studentProfileRepository.existsByStudentId(template.getStudentId())) {
                match = Optional.of(approvedStudentRepository.save(template));
            }
            match.filter(a -> a.getCollegeEmail().equalsIgnoreCase(template.getCollegeEmail())
                    && a.getDepartment().equals(template.getDepartment())
                    && Objects.equals(a.getCurrentSemester(), template.getCurrentSemester()))
                    .ifPresent(a -> activateStudent(a, a.getStudentId().equals(demoStudentId)
                            && a.getCollegeEmail().equalsIgnoreCase(demoStudentEmail)
                            ? demoStudentPassword : cohortPassword(a.getStudentId())));
        }
        for (ApprovedFaculty template : builtInFaculty()) {
            if (!departmentActive(template.getDepartment())) continue;
            Optional<ApprovedFaculty> match = approvedFacultyRepository.findByFacultyId(template.getFacultyId());
            if (match.isEmpty() && approvedFacultyRepository.findByCollegeEmail(template.getCollegeEmail()).isEmpty()
                    && !userRepository.existsByEmail(template.getCollegeEmail())
                    && !facultyProfileRepository.existsByFacultyId(template.getFacultyId())) {
                match = Optional.of(approvedFacultyRepository.save(template));
            }
            match.filter(a -> a.getCollegeEmail().equalsIgnoreCase(template.getCollegeEmail())
                    && a.getDepartment().equals(template.getDepartment()))
                    .ifPresent(a -> activateFaculty(a, a.getFacultyId().equals(demoFacultyId)
                            && a.getCollegeEmail().equalsIgnoreCase(demoFacultyEmail)
                            ? demoFacultyPassword : cohortPassword(a.getFacultyId())));
        }
    }

    private boolean departmentActive(String code) {
        return departmentRepository.findByShortCodeIgnoreCase(code).map(Department::isActive).orElse(false);
    }

    // A unique deterministic password per synthetic account, without storing plaintext.
    private String cohortPassword(String id) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(cohortSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(id.getBytes(StandardCharsets.UTF_8)));
        } catch (java.security.GeneralSecurityException e) {
            throw new IllegalStateException("Unable to derive demo credentials", e);
        }
    }

    private void activateStudent(ApprovedStudent approved, String password) {
        if (!approved.isActive() || !departmentActive(approved.getDepartment())) return;
        String email = approved.getCollegeEmail().trim().toLowerCase(Locale.ROOT);
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent()) {
            // Backfill only the matching, active, already registered demo record.
            User user = existing.get();
            StudentProfile profile = user.getStudentProfile();
            if (approved.isRegistered() && user.getRole() == Role.STUDENT && user.getStatus() == UserStatus.ACTIVE
                    && profile != null && approved.getStudentId().equals(profile.getStudentId())
                    && approved.getDepartment().equals(user.getDepartment())
                    && Objects.equals(approved.getCurrentSemester(), profile.getCurrentSemester())) {
                studentDataInitializerService.initializeStudentData(user, profile);
            }
            return;
        }
        if (approved.isRegistered() || studentProfileRepository.existsByStudentId(approved.getStudentId())) return;
        User user = new User();
        user.setName(approved.getName());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(Role.STUDENT);
        user.setDepartment(approved.getDepartment());
        user.setStatus(UserStatus.ACTIVE);
        StudentProfile profile = new StudentProfile();
        profile.setUser(user);
        profile.setStudentId(approved.getStudentId());
        profile.setAdmissionYear(approved.getAdmissionYear());
        profile.setCurrentSemester(approved.getCurrentSemester());
        user.setStudentProfile(profile);
        User saved = userRepository.save(user);
        approved.setRegistered(true);
        approvedStudentRepository.save(approved);
        studentDataInitializerService.initializeStudentData(saved, profile);
    }

    private void activateFaculty(ApprovedFaculty approved, String password) {
        if (!approved.isActive() || !departmentActive(approved.getDepartment())) return;
        String email = approved.getCollegeEmail().trim().toLowerCase(Locale.ROOT);
        Optional<User> existing = userRepository.findByEmail(email);
        if (existing.isPresent()) {
            User user = existing.get();
            FacultyProfile profile = user.getFacultyProfile();
            if (approved.isRegistered() && user.getRole() == Role.FACULTY && user.getStatus() == UserStatus.ACTIVE
                    && profile != null && approved.getFacultyId().equals(profile.getFacultyId())
                    && approved.getDepartment().equals(user.getDepartment())) {
                facultyDataInitializerService.assignInitialCourses(user, profile);
            }
            return;
        }
        if (approved.isRegistered() || facultyProfileRepository.existsByFacultyId(approved.getFacultyId())) return;
        User user = new User();
        user.setName(approved.getName());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(Role.FACULTY);
        user.setDepartment(approved.getDepartment());
        user.setStatus(UserStatus.ACTIVE);
        FacultyProfile profile = new FacultyProfile();
        profile.setUser(user);
        profile.setFacultyId(approved.getFacultyId());
        profile.setDepartment(approved.getDepartment());
        user.setFacultyProfile(profile);
        User saved = userRepository.save(user);
        approved.setRegistered(true);
        approvedFacultyRepository.save(approved);
        facultyDataInitializerService.assignInitialCourses(saved, profile);
    }
}
