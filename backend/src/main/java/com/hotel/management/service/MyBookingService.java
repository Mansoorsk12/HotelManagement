package com.hotel.management.service;

import com.hotel.management.dto.BookingRequest;
import com.hotel.management.dto.MyBookingRequest;
import com.hotel.management.entity.Booking;
import com.hotel.management.entity.Customer;
import com.hotel.management.entity.User;
import com.hotel.management.exception.UnauthorizedException;
import com.hotel.management.repository.BookingRepository;
import com.hotel.management.repository.CustomerRepository;
import com.hotel.management.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MyBookingService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final BookingRepository bookingRepository;
    private final BookingService bookingService;

    public MyBookingService(UserRepository userRepository,
                            CustomerRepository customerRepository,
                            BookingRepository bookingRepository,
                            BookingService bookingService) {
        this.userRepository = userRepository;
        this.customerRepository = customerRepository;
        this.bookingRepository = bookingRepository;
        this.bookingService = bookingService;
    }

    public List<Booking> myBookings(String email) {
        return customerRepository.findByEmailIgnoreCase(email)
            .map(c -> bookingRepository.findByCustomerIdOrderByIdDesc(c.getId()))
            .orElse(List.of());
    }

    @Transactional
    public Booking book(String email, MyBookingRequest request) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new UnauthorizedException("Account not found"));

        Customer customer = customerRepository.findByEmailIgnoreCase(email)
            .orElseGet(() -> {
                Customer created = new Customer();
                created.setFullName(user.getFullName());
                created.setEmail(user.getEmail());
                created.setPhone(request.phone());
                return customerRepository.save(created);
            });

        return bookingService.createBooking(new BookingRequest(
            customer.getId(), request.roomId(), request.checkInDate(), request.checkOutDate()));
    }
}