package it.ricette.backend;

import static org.hamcrest.Matchers.hasSize;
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
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "spring.datasource.url=jdbc:h2:mem:recipe-api;DB_CLOSE_DELAY=-1")
@AutoConfigureMockMvc(addFilters = false)
class RecipeApiTest {
    @Autowired MockMvc mvc;
    @Autowired RecipeRepository repository;
    @Autowired ObjectMapper mapper;

    private static final String VALID = """
        {"name":"Pasta","category":"Primi","ingredients":"Pasta\\nPomodoro","instructions":"Cuocere"}
        """;

    @BeforeEach
    void clear() {
        repository.deleteAll();
    }

    @Test
    void listCreateReadAndUpdate() throws Exception {
        mvc.perform(get("/api/recipes")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(0)));
        String body = mvc.perform(post("/api/recipes").contentType(MediaType.APPLICATION_JSON).content(VALID))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.ingredients").value("Pasta\nPomodoro"))
            .andReturn().getResponse().getContentAsString();
        JsonNode created = mapper.readTree(body);
        long id = created.get("id").asLong();
        mvc.perform(get("/api/recipes")).andExpect(status().isOk()).andExpect(jsonPath("$", hasSize(1)))
            .andExpect(jsonPath("$[0].name").value("Pasta"));
        mvc.perform(get("/api/recipes/{id}", id)).andExpect(status().isOk())
            .andExpect(jsonPath("$.category").value("Primi"))
            .andExpect(jsonPath("$.ingredients").value("Pasta\nPomodoro"))
            .andExpect(jsonPath("$.instructions").value("Cuocere"));
        mvc.perform(put("/api/recipes/{id}", id).contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Risotto","category":"Primi","ingredients":"Riso","instructions":"Mescolare"}
                    """))
            .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Risotto"));
        mvc.perform(get("/api/recipes/{id}", id)).andExpect(status().isOk())
            .andExpect(jsonPath("$.name").value("Risotto"))
            .andExpect(jsonPath("$.instructions").value("Mescolare"));
        mvc.perform(put("/api/recipes/{id}", id).contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"\",\"category\":\"Primi\",\"ingredients\":\"Riso\",\"instructions\":\"Mescolare\"}"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields.name").exists());
        mvc.perform(get("/api/recipes/{id}", id)).andExpect(jsonPath("$.name").value("Risotto"));
    }

    @Test
    void invalidInputAndNotFoundDoNotChangeData() throws Exception {
        for (String invalid : new String[] {
            "{}", "{\"name\":\" \",\"category\":\"X\",\"ingredients\":\"Y\",\"instructions\":\"Z\"}",
            "{\"name\":\"X\",\"category\":\" \",\"ingredients\":\"Y\",\"instructions\":\"Z\"}",
            "{\"name\":\"X\",\"category\":\"Y\",\"ingredients\":\" \",\"instructions\":\"Z\"}",
            "{\"name\":\"X\",\"category\":\"Y\",\"ingredients\":\"Z\",\"instructions\":\" \"}"
        }) {
            mvc.perform(post("/api/recipes").contentType(MediaType.APPLICATION_JSON).content(invalid))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.fields").isMap());
        }
        mvc.perform(post("/api/recipes").contentType(MediaType.APPLICATION_JSON).content("{"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
        mvc.perform(get("/api/recipes/99999")).andExpect(status().isNotFound());
        mvc.perform(put("/api/recipes/99999").contentType(MediaType.APPLICATION_JSON).content(VALID))
            .andExpect(status().isNotFound());
        mvc.perform(get("/api/recipes")).andExpect(jsonPath("$", hasSize(0)));
    }
}
