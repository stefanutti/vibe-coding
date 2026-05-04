package com.example.toupper;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ToupperServiceTest {

    private final ToupperService service = new ToupperService();

    @Test
    void toUppercase_convertsLowercaseString() {
        assertThat(service.toUppercase("hello world")).isEqualTo("HELLO WORLD");
    }

    @Test
    void toUppercase_handlesAlreadyUppercase() {
        assertThat(service.toUppercase("ALREADY")).isEqualTo("ALREADY");
    }

    @Test
    void toUppercase_handlesMixedCase() {
        assertThat(service.toUppercase("HeLLo WoRLd")).isEqualTo("HELLO WORLD");
    }
}
