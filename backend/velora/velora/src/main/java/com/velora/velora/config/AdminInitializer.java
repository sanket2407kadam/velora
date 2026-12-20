
package com.velora.velora.config;

import com.velora.velora.entity.Role;
import com.velora.velora.entity.User;
import com.velora.velora.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class AdminInitializer {

    @Value("${app.admin.name}")
    private String adminName;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.phone}")
    private String adminPhone;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Bean
    public CommandLineRunner createAdmin(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            String email = adminEmail.trim().toLowerCase();

            if (userRepository.existsByEmail(email)) {
                System.out.println(
                        "Admin email already exists. No account created."
                );
                return;
            }

            User admin = new User();

            admin.setFullName(adminName);
            admin.setEmail(email);
            admin.setPhone(adminPhone);
            admin.setPasswordHash(
                    passwordEncoder.encode(adminPassword)
            );
            admin.setRole(Role.ADMIN);
            admin.setActive(true);

            userRepository.save(admin);

            System.out.println("VELORA Admin account created.");
        };
    }
}
