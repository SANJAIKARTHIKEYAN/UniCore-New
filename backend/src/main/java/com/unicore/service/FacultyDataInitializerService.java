package com.unicore.service;

import com.unicore.entity.Course;
import com.unicore.entity.FacultyProfile;
import com.unicore.entity.User;
import com.unicore.entity.Role;
import com.unicore.entity.UserStatus;
import com.unicore.repository.CourseRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class FacultyDataInitializerService {

    @org.springframework.beans.factory.annotation.Value("${unicore.demo.sample-data:false}")
    private boolean sampleData;

    private final CourseRepository courseRepository;

    public FacultyDataInitializerService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Transactional
    public void assignInitialCourses(User facultyUser, FacultyProfile profile) {
        if (!sampleData || facultyUser == null || profile == null || facultyUser.getRole() != Role.FACULTY || facultyUser.getStatus() != UserStatus.ACTIVE) {
            return;
        }

        String facultyId = profile.getFacultyId();
        String dept = facultyUser.getDepartment();

        // 1. Map standard demo faculty IDs to specific course codes
        Map<String, List<String>> presetAssignments = new HashMap<>();
        presetAssignments.put("BCA-FAC-001", Arrays.asList("BCA101", "BCA102", "BCA201", "BCA202", "BCA401", "BCA402", "BCA501", "BCA601"));
        presetAssignments.put("BCA-FAC-002", Arrays.asList("BCA103", "BCA203", "BCA301", "BCA302", "BCA303", "BCA403", "BCA502", "BCA503", "BCA602"));
        presetAssignments.put("BSCS-FAC-001", Arrays.asList("BSCS101", "BSCS201", "BSCS202", "BSCS501"));
        presetAssignments.put("BSCS-FAC-002", Arrays.asList("BSCS301", "BSCS401", "BSCS601"));
        presetAssignments.put("BCOM-FAC-001", Arrays.asList("BCOM101", "BCOM201", "BCOM202", "BCOM501"));
        presetAssignments.put("BCOM-FAC-002", Arrays.asList("BCOM301", "BCOM401", "BCOM601"));
        presetAssignments.put("BBA-FAC-001", Arrays.asList("BBA101", "BBA201", "BBA202", "BBA501"));
        presetAssignments.put("BBA-FAC-002", Arrays.asList("BBA301", "BBA401", "BBA601"));
        presetAssignments.put("BSM-FAC-001", Arrays.asList("BSM101", "BSM201", "BSM202", "BSM501"));
        presetAssignments.put("BSM-FAC-002", Arrays.asList("BSM301", "BSM401", "BSM601"));

        if (presetAssignments.containsKey(facultyId)) {
            List<String> codes = presetAssignments.get(facultyId);
            for (String code : codes) {
                courseRepository.findByCourseCode(code).ifPresent(course -> {
                    if (course.getInstructor() == null && dept.equals(course.getDepartment())) {
                        course.setInstructor(facultyUser);
                        courseRepository.save(course);
                    }
                });
            }
        } else {
            // Fallback for custom registered faculty: pick up to 3 unassigned courses in their department
            List<Course> unassigned = courseRepository.findByDepartmentAndInstructorIsNull(dept);
            int count = 0;
            for (Course course : unassigned) {
                if (count >= 3) break;
                course.setInstructor(facultyUser);
                courseRepository.save(course);
                count++;
            }
        }
    }
}
