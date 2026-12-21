package it.ricette.backend;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:auth-test;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class AuthenticationIntegrationTest {
    private static final String PASSWORD = "test-only-password";
    private static final String BODY = """
        {"name":"Torta","category":"Dolci","ingredients":"Farina","instructions":"Cuocere"}
        """;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired RecipeRepository repository;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry registry) {
        registry.add("recipes.admin.username", () -> "test-admin");
        registry.add("recipes.admin.password-hash",
            () -> PasswordEncoderFactories.createDelegatingPasswordEncoder().encode(PASSWORD));
    }

    @BeforeEach
    void clean() {
        repository.deleteAll();
    }

    record Token(MockHttpSession session, String header, String value) {}

    Token token(MockHttpSession session) throws Exception {
        var request = get("/api/auth/csrf");
        if (session != null) request.session(session);
        MvcResult result = mvc.perform(request).andExpect(status().isOk()).andReturn();
        JsonNode json = mapper.readTree(result.getResponse().getContentAsString());
        return new Token((MockHttpSession) result.getRequest().getSession(false),
            json.get("headerName").asText(), json.get("token").asText());
    }

    MockHttpSession login() throws Exception {
        Token csrf = token(null);
        MvcResult result = mvc.perform(post("/api/auth/login").session(csrf.session())
                .header(csrf.header(), csrf.value()).param("username", "test-admin").param("password", PASSWORD))
            .andExpect(status().isNoContent()).andExpect(header().doesNotExist("Location")).andReturn();
        return (MockHttpSession) result.getRequest().getSession(false);
    }

    @Test
    void fullSessionLifecycleProtectsWrites() throws Exception {
        mvc.perform(get("/api/auth/session")).andExpect(status().isOk())
            .andExpect(jsonPath("$.authenticated").value(false));
        mvc.perform(get("/api/recipes")).andExpect(status().isOk());
        Token anonymous = token(null);
        mvc.perform(post("/api/recipes").session(anonymous.session())
                .header(anonymous.header(), anonymous.value()).contentType(MediaType.APPLICATION_JSON).content(BODY))
            .andExpect(status().isUnauthorized()).andExpect(header().doesNotExist("Location"));
        assertThat(repository.count()).isZero();

        MockHttpSession session = login();
        mvc.perform(get("/api/auth/session").session(session)).andExpect(jsonPath("$.authenticated").value(true));
        Token csrf = token(session);
        mvc.perform(post("/api/recipes").session(session).contentType(MediaType.APPLICATION_JSON).content(BODY))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/recipes").session(session).header(csrf.header(), "invalid")
                .contentType(MediaType.APPLICATION_JSON).content(BODY))
            .andExpect(status().isForbidden());
        assertThat(repository.count()).isZero();
        MvcResult created = mvc.perform(post("/api/recipes").session(session).header(csrf.header(), csrf.value())
                .contentType(MediaType.APPLICATION_JSON).content(BODY))
            .andExpect(status().isCreated()).andReturn();
        long id = mapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();
        mvc.perform(put("/api/recipes/{id}", id).session(session).header(csrf.header(), csrf.value())
                .contentType(MediaType.APPLICATION_JSON).content(BODY.replace("Torta", "Biscotti")))
            .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Biscotti"));
        mvc.perform(post("/api/auth/logout").session(session).header(csrf.header(), csrf.value()))
            .andExpect(status().isNoContent()).andExpect(header().doesNotExist("Location"));
        assertThat(session.isInvalid()).isTrue();
        Token newSession = token(null);
        mvc.perform(post("/api/recipes").session(newSession.session())
                .header(newSession.header(), newSession.value()).contentType(MediaType.APPLICATION_JSON).content(BODY))
            .andExpect(status().isUnauthorized());
        assertThat(repository.count()).isEqualTo(1);
    }

    @Test
    void loginRequiresCsrfAndRejectsBadCredentials() throws Exception {
        Token csrf = token(null);
        mvc.perform(post("/api/auth/login").session(csrf.session()).param("username", "test-admin").param("password", PASSWORD))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/login").session(csrf.session()).header(csrf.header(), "wrong")
                .param("username", "test-admin").param("password", PASSWORD))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/login").session(csrf.session()).header(csrf.header(), csrf.value())
                .param("username", "test-admin").param("password", "incorrect"))
            .andExpect(status().isUnauthorized()).andExpect(header().doesNotExist("Location"))
            .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("incorrect"))));
        mvc.perform(get("/api/auth/session").session(csrf.session())).andExpect(jsonPath("$.authenticated").value(false));
    }

    @Test
    void expiredSessionCannotModifyRecipes() throws Exception {
        MockHttpSession session = login();
        Token old = token(session);
        session.invalidate();
        Token replacement = token(null);
        mvc.perform(post("/api/recipes").session(replacement.session()).header(old.header(), old.value())
                .contentType(MediaType.APPLICATION_JSON).content(BODY))
            .andExpect(status().isForbidden());
        assertThat(repository.count()).isZero();
    }
}
