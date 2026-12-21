package it.ricette.backend;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

class RecipePersistenceTest {
    @TempDir Path temp;

    @Test
    void recipesSurviveApplicationRestart() throws Exception {
        String url = "jdbc:h2:file:" + temp.resolve("recipes") + ";DB_CLOSE_ON_EXIT=FALSE";
        long id;
        try (ConfigurableApplicationContext first = start(url)) {
            MockMvc mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) first).build();
            String json = mvc.perform(post("/api/recipes").contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"name":"Zuppa","category":"Primi","ingredients":"Fagioli","instructions":"Cuocere"}
                    """))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
            id = first.getBean(com.fasterxml.jackson.databind.ObjectMapper.class).readTree(json).get("id").asLong();
            mvc.perform(put("/api/recipes/{id}", id).contentType(MediaType.APPLICATION_JSON)
                    .content("""
                        {"name":"Zuppa aggiornata","category":"Primi","ingredients":"Fagioli","instructions":"Cuocere"}
                        """))
                .andExpect(status().isOk());
        }
        assertThat(temp.resolve("recipes.mv.db")).exists();
        try (ConfigurableApplicationContext second = start(url)) {
            MockMvc mvc = MockMvcBuilders.webAppContextSetup((WebApplicationContext) second).build();
            mvc.perform(get("/api/recipes/{id}", id)).andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Zuppa aggiornata"))
                .andExpect(jsonPath("$.ingredients").value("Fagioli"));
        }
    }

    private ConfigurableApplicationContext start(String url) {
        return new SpringApplicationBuilder(RecipesApplication.class).run(
            "--server.port=0", "--spring.datasource.url=" + url, "--spring.main.banner-mode=off");
    }
}
