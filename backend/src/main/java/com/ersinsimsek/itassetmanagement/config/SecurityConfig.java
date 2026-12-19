package com.ersinsimsek.itassetmanagement.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean
    InMemoryUserDetailsManager accounts(@Value("${EDITOR_PASSWORD}") String editor,
                                        @Value("${VIEWER_PASSWORD}") String viewer) {
        if (editor.isBlank() || viewer.isBlank() || editor.equals(viewer)) {
            throw new IllegalArgumentException("Use two distinct non-empty account passwords");
        }
        var encoder = new BCryptPasswordEncoder();
        return new InMemoryUserDetailsManager(
                User.withUsername("editor").password("{bcrypt}" + encoder.encode(editor)).roles("EDITOR").build(),
                User.withUsername("viewer").password("{bcrypt}" + encoder.encode(viewer)).roles("VIEWER").build());
    }

    @Bean
    SecurityFilterChain access(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/**").authenticated()
                        .requestMatchers(HttpMethod.HEAD, "/**").authenticated()
                        .anyRequest().hasRole("EDITOR"))
                .formLogin(login -> login.defaultSuccessUrl("/", true).permitAll())
                .logout(logout -> logout.permitAll())
                .build();
    }
}
