package com.example.toupper;

import org.springframework.stereotype.Service;

@Service
public class ToupperService {

    public String toUppercase(String value) {
        return value.toUpperCase();
    }
}
