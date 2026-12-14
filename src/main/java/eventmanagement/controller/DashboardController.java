package eventmanagement.controller;

import eventmanagement.entity.User;
import eventmanagement.repository.EventRepository;
import eventmanagement.repository.RegistrationRepository;
import eventmanagement.repository.UserRepository;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = "*")
public class DashboardController {

    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;
    private final UserRepository userRepository;

    public DashboardController(
            EventRepository eventRepository,
            RegistrationRepository registrationRepository,
            UserRepository userRepository) {

        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/organiser")
    @PreAuthorize("hasAnyRole('ORGANISER', 'SUPER_ADMIN')")
    public Map<String, Object> getOrganiserDashboard(Principal principal) {

        User user = userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Long userId = user.getId();

        Map<String, Object> dashboard = new HashMap<>();

        dashboard.put("totalEvents",
                eventRepository.findByOrganiserId(userId).size());

        long totalRegistrations = 0;
long activeRegistrations = 0;
long cancelledRegistrations = 0;

var events = eventRepository.findByOrganiserId(userId);

for (var event : events) {
    totalRegistrations += registrationRepository.countByEventId(event.getId());

    activeRegistrations += registrationRepository.countByEventIdAndStatus(
            event.getId(), "REGISTERED");

    cancelledRegistrations += registrationRepository.countByEventIdAndStatus(
            event.getId(), "CANCELLED");
}

dashboard.put("totalRegistrations", totalRegistrations);
dashboard.put("activeRegistrations", activeRegistrations);
dashboard.put("cancelledRegistrations", cancelledRegistrations);
        
return dashboard;
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public Map<String, Object> getAdminDashboard() {

        Map<String, Object> report = new HashMap<>();

        report.put("totalUsers", userRepository.count());

        report.put("totalEvents", eventRepository.count());

        report.put("totalRegistrations",
                registrationRepository.count());

        report.put("activeRegistrations",
                registrationRepository.countByStatus("REGISTERED"));

        report.put("cancelledRegistrations",
                registrationRepository.countByStatus("CANCELLED"));

        return report;
    }
}
