package com.unicore;

import com.unicore.dto.request.CreateStudentAdminRequest;
import com.unicore.dto.request.CreateFacultyAdminRequest;
import com.unicore.service.AdvisorService;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AccountSafetyTest {
    @Test
    void adminProvisioningRequiresExplicitPasswords() {
        try (var factory = Validation.buildDefaultValidatorFactory()) {
            var validator = factory.getValidator();
            for (var type : java.util.List.of(CreateStudentAdminRequest.class, CreateFacultyAdminRequest.class)) {
                assertFalse(validator.validateValue(type, "password", null).isEmpty());
                assertFalse(validator.validateValue(type, "password", "        ").isEmpty());
                assertFalse(validator.validateValue(type, "password", "short").isEmpty());
                assertTrue(validator.validateValue(type, "password", "test-only-sample").isEmpty());
            }
        }
    }

    @Test
    void keyAloneCannotActivateExternalAdvisor() {
        var advisor = mock(AdvisorService.class, CALLS_REAL_METHODS);
        ReflectionTestUtils.setField(advisor, "aiApiKey", "test-only-value");
        assertEquals(Boolean.FALSE, ReflectionTestUtils.invokeMethod(advisor, "isExternalAiConfigured"));
        ReflectionTestUtils.setField(advisor, "externalEnabled", true);
        assertEquals(Boolean.TRUE, ReflectionTestUtils.invokeMethod(advisor, "isExternalAiConfigured"));
    }
}
