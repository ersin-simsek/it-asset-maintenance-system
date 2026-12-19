package com.ersinsimsek.itassetmanagement.controller;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class SessionController {
    @GetMapping("/api/csrf")
    @ResponseBody
    public CsrfToken csrf(CsrfToken token) {
        return token;
    }

    @GetMapping({"/dashboard", "/devices", "/service-records"})
    public String frontend() {
        return "forward:/index.html";
    }
}
