package eventmanagement.repository;

import eventmanagement.entity.Registration;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    List<Registration> findByEventId(Long eventId);

    List<Registration> findByUserId(Long userId);
    boolean existsByEventIdAndUserIdAndStatus(Long eventId, Long userId, String status);
    long countByEventId(Long eventId);

    long countByEventIdAndStatus(Long eventId, String status);
    long countByUserId(Long userId);
    long countByUserIdAndStatus(Long userId, String status);
    long countByStatus(String status);
}