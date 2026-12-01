package com.hotel.management.repository;

import com.hotel.management.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {

    @Query("""
        SELECT r FROM Room r
        WHERE r.status <> com.hotel.management.enums.RoomStatus.MAINTENANCE
          AND r.id NOT IN (
            SELECT b.room.id FROM Booking b
            WHERE b.status <> com.hotel.management.enums.BookingStatus.CANCELLED
              AND b.checkInDate < :checkOut
              AND b.checkOutDate > :checkIn)
        ORDER BY r.pricePerNight
        """)
    List<Room> findAvailable(@Param("checkIn") LocalDate checkIn,
                             @Param("checkOut") LocalDate checkOut);
}