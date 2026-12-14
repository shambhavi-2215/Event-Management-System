package eventmanagement.service;

import eventmanagement.entity.Registration;
import eventmanagement.repository.RegistrationRepository;
import eventmanagement.repository.EventRepository;
import eventmanagement.repository.UserRepository;
import eventmanagement.entity.User;
import org.springframework.stereotype.Service;
import eventmanagement.entity.Event;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class RegistrationService {

    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    public RegistrationService(
        RegistrationRepository registrationRepository,
        EventRepository eventRepository,
        UserRepository userRepository) {

    this.registrationRepository = registrationRepository;
    this.eventRepository = eventRepository;
    this.userRepository = userRepository;
}

    public Registration register(Long eventId, Long userId) {

    Event event = eventRepository.findById(eventId)
        .orElseThrow(() -> new RuntimeException("Event not found"));
        if (!"PUBLISHED".equalsIgnoreCase(event.getStatus())) {
    throw new RuntimeException("Registration is allowed only for published events");
}

    boolean alreadyRegistered =
        registrationRepository.existsByEventIdAndUserIdAndStatus(eventId, userId, "REGISTERED");

    if (alreadyRegistered) {
        throw new RuntimeException("You are already registered for this event");
    }

    long registeredCount = registrationRepository.countByEventIdAndStatus(eventId, "REGISTERED");
    if (registeredCount >= event.getCapacity()) {
        throw new RuntimeException("Sorry, this event is full");
    }

    Registration registration = new Registration();
    registration.setEventId(eventId);
    registration.setUserId(userId);
    registration.setRegistrationDate(LocalDateTime.now());
    registration.setStatus("REGISTERED");

    return registrationRepository.save(registration);
}

    public List<Registration> getByEvent(Long eventId) {
        return registrationRepository.findByEventId(eventId);
    }

    public void validateEventOwnership(Long eventId, Long organiserId) {

    Event event = eventRepository.findById(eventId)
        .orElseThrow(() -> new RuntimeException("Event not found"));

    if (event.getOrganiserId() == null ||
        !event.getOrganiserId().equals(organiserId)) {
        throw new RuntimeException(
            "You cannot access registrations of this event");
    }
}

    public List<Registration> getByUser(Long userId) {
        return registrationRepository.findByUserId(userId);
    }

    public Registration cancelRegistration(Long registrationId, Long userId) {

    Registration registration = registrationRepository.findById(registrationId)
        .orElseThrow(() -> new RuntimeException("Registration not found"));

    if (!registration.getUserId().equals(userId)) {
        throw new RuntimeException("You cannot cancel this registration");
    }

    if ("CANCELLED".equalsIgnoreCase(registration.getStatus())) {
        throw new RuntimeException("Registration already cancelled");
    }

    registration.setStatus("CANCELLED");

    return registrationRepository.save(registration);
}

public List<Registration> getAllRegistrations() {
    return registrationRepository.findAll();
}
public Long getUserIdByEmail(String email){
    User user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));

    return user.getId();
}
}