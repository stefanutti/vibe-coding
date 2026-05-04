package com.example.toupper;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ToupperController.class)
class ToupperControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ToupperService toupperService;

    @Test
    void uppercase_returnsConvertedString() throws Exception {
        when(toupperService.toUppercase("hello")).thenReturn("HELLO");

        mockMvc.perform(get("/api/v1/uppercase").param("value", "hello"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.original").value("hello"))
                .andExpect(jsonPath("$.uppercase").value("HELLO"));
    }

    @Test
    void uppercase_returnsBadRequest_whenValueIsBlank() throws Exception {
        mockMvc.perform(get("/api/v1/uppercase").param("value", "  "))
                .andExpect(status().isBadRequest());
    }

    @Test
    void uppercase_returnsBadRequest_whenValueIsMissing() throws Exception {
        mockMvc.perform(get("/api/v1/uppercase"))
                .andExpect(status().isBadRequest());
    }
}
