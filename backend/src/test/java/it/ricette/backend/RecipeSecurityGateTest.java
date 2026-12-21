package it.ricette.backend;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:recipe-security;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc
class RecipeSecurityGateTest {
    @Autowired MockMvc mvc;

    @Test
    void publicReadsWorkAndAnonymousWritesAreDenied() throws Exception {
        mvc.perform(get("/api/recipes")).andExpect(status().isOk());
        mvc.perform(post("/api/recipes").contentType(MediaType.APPLICATION_JSON)
            .content("{\"name\":\"x\",\"category\":\"x\",\"ingredients\":\"x\",\"instructions\":\"x\"}"))
            .andExpect(status().isForbidden());
        mvc.perform(post("/api/recipes").with(csrf()).contentType(MediaType.APPLICATION_JSON)
            .content("{\"name\":\"x\",\"category\":\"x\",\"ingredients\":\"x\",\"instructions\":\"x\"}"))
            .andExpect(status().isUnauthorized());
        mvc.perform(put("/api/recipes/1").with(csrf()).contentType(MediaType.APPLICATION_JSON)
            .content("{\"name\":\"x\",\"category\":\"x\",\"ingredients\":\"x\",\"instructions\":\"x\"}"))
            .andExpect(status().isUnauthorized());
    }
}
