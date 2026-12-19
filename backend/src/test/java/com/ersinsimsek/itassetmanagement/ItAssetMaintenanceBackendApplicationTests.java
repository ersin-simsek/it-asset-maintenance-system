package com.ersinsimsek.itassetmanagement;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.mock.web.MockHttpSession;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestBuilders.formLogin;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.response.SecurityMockMvcResultMatchers.authenticated;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import org.springframework.beans.factory.annotation.Value;
import static org.junit.jupiter.api.Assertions.assertEquals;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = {"EDITOR_PASSWORD=test-editor", "VIEWER_PASSWORD=test-viewer"})
class ItAssetMaintenanceBackendApplicationTests {

	@Test
	void anonymousUsersMustSignIn(@Value("${local.server.port}") int port) throws Exception {
		var request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/devices"))
				.header("Accept", "text/html").GET().build();
		var response = HttpClient.newHttpClient().send(request, HttpResponse.BodyHandlers.discarding());
		assertEquals(302, response.statusCode());
		assertEquals("/login", URI.create(response.headers().firstValue("location").orElseThrow()).getPath());
	}


    @Test
    void loginAndWritePermissions(@Autowired WebApplicationContext context) throws Exception {
        var mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
        for (String role : new String[]{"viewer", "editor"}) {
            var login = mvc.perform(formLogin().user(role).password("test-" + role))
                    .andExpect(authenticated().withUsername(role)).andReturn();
            var session = (MockHttpSession) login.getRequest().getSession(false);
            mvc.perform(get("/api/devices").session(session)).andExpect(status().isOk());
            mvc.perform(get("/api/csrf").session(session)).andExpect(status().isOk());
            mvc.perform(post("/api/devices").session(session).contentType("application/json").content("{}"))
                    .andExpect(status().isForbidden());
            // An empty device reaches validation for editors only. Nothing is persisted.
            mvc.perform(post("/api/devices").session(session).with(csrf())
                            .contentType("application/json").content("{}"))
                    .andExpect(status().is(role.equals("editor") ? 400 : 403));
        }
    }
}
