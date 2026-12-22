package com.unicore.repository;

import com.unicore.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

@Repository
public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    // Current teaching roster: active students, correct department/semester, latest enrollment.
    String CURRENT = " e.student.role = com.unicore.entity.Role.STUDENT"
            + " and e.student.status = com.unicore.entity.UserStatus.ACTIVE"
            + " and e.student.department = e.course.department"
            + " and e.student.studentProfile.currentSemester = e.semester"
            + " and e.course.semester = e.semester"
            + " and e.academicYear = (select max(other.academicYear) from Enrollment other"
            + " where other.student.id = e.student.id and other.course.id = e.course.id"
            + " and other.semester = e.semester)";

    @Query("select e from Enrollment e where e.course.id = :courseId and" + CURRENT + " order by e.student.id")
    List<Enrollment> findCurrentByCourseId(@Param("courseId") Long courseId);

    @Query("select e from Enrollment e where e.student.id = :studentId and" + CURRENT + " order by e.course.courseCode")
    List<Enrollment> findCurrentByStudentId(@Param("studentId") Long studentId);

    @Query("select count(distinct e.student.id) from Enrollment e where e.course.instructor.id = :facultyId and" + CURRENT)
    long countCurrentStudentsForFaculty(@Param("facultyId") Long facultyId);

    @Query("select count(distinct e.student.id) from Enrollment e where" + CURRENT)
    long countCurrentStudents();

    @Query("select count(e) from Enrollment e where" + CURRENT)
    long countCurrentEnrollments();

    List<Enrollment> findByStudentId(Long studentId);
    List<Enrollment> findByStudentIdAndSemester(Long studentId, Integer semester);
    List<Enrollment> findByCourseId(Long courseId);
    long countByCourseId(Long courseId);
    java.util.Optional<Enrollment> findByStudentIdAndCourseId(Long studentId, Long courseId);
    boolean existsByStudentIdAndCourseId(Long studentId, Long courseId);
    boolean existsByStudentIdAndCourseIdAndSemesterAndAcademicYear(Long studentId, Long courseId, Integer semester, Integer academicYear);
}
