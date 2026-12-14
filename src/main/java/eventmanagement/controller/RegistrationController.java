package eventmanagement.controller;

import eventmanagement.entity.Registration;
import eventmanagement.service.RegistrationService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/registrations")
@CrossOrigin(origins = "*")
public class RegistrationController {

    private final RegistrationService registrationService;

    public RegistrationController(RegistrationService registrationService) {
        this.registrationService = registrationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('PARTICIPANT')")
    public ResponseEntity<?> register(
            @RequestParam Long eventId,
            Principal principal) {
        try {
            Registration registration =
                    registrationService.register(eventId, getUserId(principal));

            return ResponseEntity.ok(registration);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(e.getMessage());
        }
    }

   @GetMapping("/event/{eventId}")
@PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORGANISER')")
public List<Registration> getByEvent(
        @PathVariable Long eventId,
        Authentication authentication) {

    boolean isAdmin = authentication.getAuthorities()
        .stream()
        .anyMatch(a -> a.getAuthority().equals("ROLE_SUPER_ADMIN"));

    if (!isAdmin) {
        Long organiserId =
            registrationService.getUserIdByEmail(authentication.getName());

        registrationService.validateEventOwnership(eventId, organiserId);
    }

    return registrationService.getByEvent(eventId);
}

    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('SUPER_ADMIN') or (hasRole('PARTICIPANT') and @userRepository.findByEmail(authentication.name).get().id == #userId)")
    public List<Registration> getByUser(
            @PathVariable Long userId) {
        return registrationService.getByUser(userId);
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public List<Registration> getAllRegistrations() {
        return registrationService.getAllRegistrations();
    }

    @PutMapping("/{registrationId}/cancel")
    @PreAuthorize("hasRole('PARTICIPANT')")
    public ResponseEntity<?> cancelRegistration(
            @PathVariable Long registrationId,
            Principal principal) {
        try {
            Registration registration =
                    registrationService.cancelRegistration(
                            registrationId, getUserId(principal));

            return ResponseEntity.ok(registration);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(e.getMessage());
        }
    }

    private Long getUserId(Principal principal) {
        return registrationService.getUserIdByEmail(principal.getName());
    }
}