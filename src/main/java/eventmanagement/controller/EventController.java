package eventmanagement.controller;

import eventmanagement.entity.Event;
import eventmanagement.service.EventService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;
import java.security.Principal;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "*")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORGANISER')")
    public Event createEvent(@RequestBody Event event, Principal principal) {
        return eventService.createEvent(event, principal.getName());
    }

    @GetMapping
    public List<Event> getAllEvents() {
        return eventService.getAllEvents();
    }

    @GetMapping("/my-events")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORGANISER')")
    public List<Event> getMyEvents(Principal principal) {
        return eventService.getEventsByOrganiser(principal.getName());
    }

    @GetMapping("/{id}")
    public Event getEventById(@PathVariable Long id) {
        return eventService.getEventById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORGANISER')")
    public Event updateEvent(@PathVariable Long id,
                             @RequestBody Event event,
                             Principal principal) {
        return eventService.updateEvent(id, event, principal.getName());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORGANISER')")
    public String deleteEvent(@PathVariable Long id, Principal principal) {
        eventService.deleteEvent(id, principal.getName());
        return "Event deleted successfully!";
    }
}