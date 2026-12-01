package com.hotel.management.controller;

import com.hotel.management.dto.MyBookingRequest;
import com.hotel.management.entity.Booking;
import com.hotel.management.service.MyBookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/my")
public class MyController {

    private final MyBookingService myBookingService;

    public MyController(MyBookingService myBookingService) {
        this.myBookingService = myBookingService;
    }

    @GetMapping("/bookings")
    public List<Booking> myBookings(Authentication authentication) {
        return myBookingService.myBookings(authentication.getName());
    }

    @PostMapping("/bookings")
    @ResponseStatus(HttpStatus.CREATED)
    public Booking book(Authentication authentication, @Valid @RequestBody MyBookingRequest request) {
        return myBookingService.book(authentication.getName(), request);
    }
}