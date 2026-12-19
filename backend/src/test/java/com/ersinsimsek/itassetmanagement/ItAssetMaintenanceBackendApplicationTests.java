package com.ersinsimsek.itassetmanagement;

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

}
