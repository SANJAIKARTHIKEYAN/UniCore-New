package com.unicore.repository;

import com.unicore.entity.AttendanceRecord;
import com.unicore.entity.AttendanceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {
    @Query("select a from AttendanceRecord a where a.student.id = :studentId and exists "
            + "(select e.id from Enrollment e where e.student.id = a.student.id and e.course.id = a.course.id and"
            + EnrollmentRepository.CURRENT + ")")
    List<AttendanceRecord> findCurrentByStudentId(@Param("studentId") Long studentId);

    List<AttendanceRecord> findByStudentIdAndCourseId(Long studentId, Long courseId);
    List<AttendanceRecord> findByStudentId(Long studentId);
    long countByStudentIdAndCourseIdAndStatus(Long studentId, Long courseId, AttendanceStatus status);
    long countByStudentIdAndCourseId(Long studentId, Long courseId);
    long countByStudentIdAndStatus(Long studentId, AttendanceStatus status);
    long countByStudentId(Long studentId);
    List<AttendanceRecord> findByCourseIdAndDate(Long courseId, LocalDate date);
    Optional<AttendanceRecord> findByStudentIdAndCourseIdAndDate(Long studentId, Long courseId, LocalDate date);
}
