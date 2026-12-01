package com.hotel.management.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

public record MyBookingRequest(
    @NotNull(message = "Room is required") Long roomId,
    @NotNull(message = "Check-in date is required")
    @FutureOrPresent(message = "Check-in date cannot be in the past") LocalDate checkInDate,
    @NotNull(message = "Check-out date is required") LocalDate checkOutDate,
    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[0-9]{10}$", message = "Phone must be 10 digits") String phone
) {}