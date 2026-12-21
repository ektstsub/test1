package it.ricette.backend;

import static org.mockito.Mockito.when;
import static org.mockito.ArgumentMatchers.any;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(RecipeController.class)
@AutoConfigureMockMvc(addFilters = false)
class RecipeStorageFailureTest {
    @Autowired MockMvc mvc;
    @MockitoBean RecipeRepository repository;

    @Test
    void storageFailureIsNotAnEmptyList() throws Exception {
        when(repository.findAll()).thenThrow(new DataAccessResourceFailureException("test failure"));
        mvc.perform(get("/api/recipes")).andExpect(status().isInternalServerError())
            .andExpect(jsonPath("$.message").value("Errore di accesso ai dati"));
    }

    @Test
    void writeFailureIsNotReportedAsSuccess() throws Exception {
        when(repository.saveAndFlush(any(Recipe.class))).thenThrow(new DataAccessResourceFailureException("test failure"));
        mvc.perform(post("/api/recipes").contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"x\",\"category\":\"x\",\"ingredients\":\"x\",\"instructions\":\"x\"}"))
            .andExpect(status().isInternalServerError())
            .andExpect(jsonPath("$.message").value("Errore di accesso ai dati"));
    }
}
