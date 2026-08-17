package com.ersinsimsek.itassetmanagement.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI applicationOpenApi() {
        Contact contact = new Contact()
                .name("Ersin Simsek");

        Info information = new Info()
                .title("IT Asset & Maintenance Management API")
                .version("1.0.0")
                .description(
                        "REST API for managing IT assets, "
                                + "maintenance workflows, handovers "
                                + "and replacement parts."
                )
                .contact(contact);

        return new OpenAPI().info(information);
    }
}
