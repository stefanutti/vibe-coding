package com.example.toupper;

import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
@Validated
public class ToupperController {

    private final ToupperService toupperService;

    public ToupperController(ToupperService toupperService) {
        this.toupperService = toupperService;
    }

    @GetMapping("/uppercase")
    public ResponseEntity<ToupperResponse> toUppercase(
            @RequestParam @NotBlank(message = "Il parametro 'value' non può essere vuoto") String value) {
        return ResponseEntity.ok(new ToupperResponse(value, toupperService.toUppercase(value)));
    }
}
