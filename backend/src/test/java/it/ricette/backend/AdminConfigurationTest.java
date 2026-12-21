package it.ricette.backend;

import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;

class AdminConfigurationTest {
    @Test
    void missingCredentialsPreventStartup() {
        assertThatThrownBy(() -> {
            try (ConfigurableApplicationContext ignored = new SpringApplicationBuilder(RecipesApplication.class).run(
                "--server.port=0", "--spring.datasource.url=jdbc:h2:mem:missing-admin",
                "--recipes.admin.username=", "--recipes.admin.password-hash=", "--spring.main.banner-mode=off")) {
            }
        }).hasRootCauseInstanceOf(IllegalStateException.class)
            .hasRootCauseMessage("Configure recipes.admin.username and a valid {bcrypt} recipes.admin.password-hash");
    }

    @Test
    void invalidHashAndUsernameAreRejected() {
        SecurityConfiguration config = new SecurityConfiguration();
        assertThatThrownBy(() -> config.userDetailsService("admin", "{noop}password"))
            .isInstanceOf(IllegalStateException.class);
        assertThatThrownBy(() -> config.userDetailsService("", "{bcrypt}$2a$10$....................................................."))
            .isInstanceOf(IllegalStateException.class);
    }
}
