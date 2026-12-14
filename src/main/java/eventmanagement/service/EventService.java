package eventmanagement.service;

import eventmanagement.entity.Event;
import eventmanagement.entity.User;
import eventmanagement.repository.EventRepository;
import eventmanagement.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    public EventService(EventRepository eventRepository,
                        UserRepository userRepository) {
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    public Event createEvent(Event event, String email) {
        User user = getUser(email);
        event.setOrganiserId(user.getId());
        return eventRepository.save(event);
    }

    public List<Event> getAllEvents() {
        return eventRepository.findAll();
    }

    public List<Event> getEventsByOrganiser(String email) {
        User user = getUser(email);
        return eventRepository.findByOrganiserId(user.getId());
    }

    public Event getEventById(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
    }

    public Event updateEvent(Long id, Event updatedEvent, String email) {
        Event event = getEventById(id);
        User user = getUser(email);

        checkPermission(event, user);

        event.setTitle(updatedEvent.getTitle());
        event.setDescription(updatedEvent.getDescription());
        event.setVenue(updatedEvent.getVenue());
        event.setEventDate(updatedEvent.getEventDate());
        event.setEventTime(updatedEvent.getEventTime());
        event.setCapacity(updatedEvent.getCapacity());
        event.setStatus(updatedEvent.getStatus());

        return eventRepository.save(event);
    }

    public void deleteEvent(Long id, String email) {
        Event event = getEventById(id);
        User user = getUser(email);

        checkPermission(event, user);
        eventRepository.delete(event);
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private void checkPermission(Event event, User user) {
        boolean isAdmin = "SUPER_ADMIN".equals(user.getRole());
        boolean isOwner = user.getId().equals(event.getOrganiserId());

        if (!isAdmin && !isOwner) {
            throw new RuntimeException(
                    "You are not allowed to manage this event"
            );
        }
    }
}